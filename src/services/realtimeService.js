import { getLiveStreamUrl, getAuthToken } from './apiClient';

/**
 * Realtime Event Service (SSE / Live Stream Client)
 * Connects to Central Backend /api/v1/live-stream
 */

let activeListeners = new Set();
let isConnecting = false;
let isConnected = false;
let reconnectTimer = null;
let abortController = null;

const notifyListeners = (eventType, payload) => {
  for (const cb of activeListeners) {
    try {
      cb(eventType, payload);
    } catch (err) {
      console.warn('[REALTIME LISTENER ERROR]:', err);
    }
  }
};

export const connectLiveStream = () => {
  if (isConnected || isConnecting) return;
  if (typeof fetch === 'undefined') return;

  isConnecting = true;
  const streamUrl = getLiveStreamUrl();
  const token = getAuthToken();

  console.log('[REALTIME SSE] Connecting to:', streamUrl);

  abortController = typeof AbortController !== 'undefined' ? new AbortController() : null;

  const headers = {
    'Accept': 'text/event-stream',
    'Cache-Control': 'no-cache',
    'ngrok-skip-browser-warning': 'true',
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  fetch(streamUrl, {
    headers,
    signal: abortController?.signal,
  })
    .then(async (response) => {
      isConnecting = false;
      if (!response.ok) {
        throw new Error(`SSE stream failed with status ${response.status}`);
      }

      isConnected = true;
      console.log('[REALTIME SSE] Connected to live event stream.');

      const reader = response.body?.getReader?.();
      if (!reader) {
        // Fallback for environments where ReadableStream is not polyfilled
        return;
      }

      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n\n');
        buffer = lines.pop(); // Retain incomplete chunk

        for (const block of lines) {
          if (!block.trim() || block.startsWith(':')) continue;

          let currentEvent = 'message';
          let currentData = null;

          const blockLines = block.split('\n');
          for (const line of blockLines) {
            if (line.startsWith('event: ')) {
              currentEvent = line.slice(7).trim();
            } else if (line.startsWith('data: ')) {
              try {
                currentData = JSON.parse(line.slice(6).trim());
              } catch (e) {
                currentData = line.slice(6).trim();
              }
            }
          }

          if (currentEvent && currentData !== null) {
            notifyListeners(currentEvent, currentData);
          }
        }
      }
    })
    .catch((err) => {
      isConnecting = false;
      isConnected = false;
      if (err.name !== 'AbortError') {
        console.warn('[REALTIME SSE ERROR] Stream disconnected, reconnecting in 5s...', err.message);
        clearTimeout(reconnectTimer);
        reconnectTimer = setTimeout(() => {
          connectLiveStream();
        }, 5000);
      }
    });
};

export const disconnectLiveStream = () => {
  if (abortController) {
    abortController.abort();
    abortController = null;
  }
  clearTimeout(reconnectTimer);
  isConnected = false;
  isConnecting = false;
};

/**
 * Subscribe to all real-time events
 */
export const subscribeToRealtimeEvents = (callback) => {
  activeListeners.add(callback);
  connectLiveStream();

  return () => {
    activeListeners.delete(callback);
    if (activeListeners.size === 0) {
      disconnectLiveStream();
    }
  };
};

/**
 * Subscribe specifically to SOS updates
 */
export const subscribeToSOSEvents = (onSOSUpdate) => {
  return subscribeToRealtimeEvents((eventType, data) => {
    if (eventType === 'EMERGENCY_SOS_NEW' || eventType === 'EMERGENCY_SOS_UPDATE') {
      onSOSUpdate(eventType, data);
    }
  });
};

/**
 * Subscribe specifically to Officer GPS Telemetry
 */
export const subscribeToTelemetry = (onTelemetry) => {
  return subscribeToRealtimeEvents((eventType, data) => {
    if (eventType === 'OFFICER_TELEMETRY') {
      onTelemetry(data);
    }
  });
};
