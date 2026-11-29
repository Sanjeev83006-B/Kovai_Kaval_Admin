import { Platform, NativeModules } from 'react-native';

const CANDIDATE_IPS = ['127.0.0.1', '10.150.184.182', '10.66.238.76'];

// Helper to determine the current host IP dynamically from Metro bundle URL or window location, with fallback
const getDevHost = () => {
  try {
    if (typeof window !== 'undefined' && window.location && window.location.hostname) {
      const host = window.location.hostname;
      if (host === 'localhost' || host === '127.0.0.1') return '127.0.0.1';
      if (host) return host;
    }
    const scriptURL = NativeModules?.SourceCode?.scriptURL;
    if (scriptURL) {
      const match = scriptURL.match(/^https?:\/\/([^/:]+)/);
      if (match && match[1] && match[1] !== 'localhost' && match[1] !== '127.0.0.1') {
        return match[1];
      }
    }
  } catch (e) {}
  return '127.0.0.1';
};

const LAN_HOST = getDevHost();

let savedCustomUrl = null;
try {
  if (typeof window !== 'undefined' && window.localStorage) {
    savedCustomUrl = window.localStorage.getItem('admin_kaval_custom_api_url') || null;
  }
} catch (e) {}

// Primary Public Internet URL for Standalone APK communication (null defaults to local/LAN central backend)
export const PRODUCTION_TUNNEL_URL = 
  savedCustomUrl ||
  (typeof process !== 'undefined' && (process.env?.EXPO_PUBLIC_API_URL || process.env?.REACT_APP_API_URL)) ||
  null;

export let API_BASE_URL = PRODUCTION_TUNNEL_URL || (Platform.OS === 'android' ? `http://${LAN_HOST}:5000/api/v1` : 'http://localhost:5000/api/v1');

let authToken = null;
try {
  if (typeof window !== 'undefined' && window.localStorage) {
    authToken = window.localStorage.getItem('admin_kaval_token') || null;
  }
} catch (e) {}

export const setAuthToken = (token) => {
  authToken = token;
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      if (token) {
        window.localStorage.setItem('admin_kaval_token', token);
      } else {
        window.localStorage.removeItem('admin_kaval_token');
      }
    }
  } catch (e) {}
};

export const getAuthToken = () => authToken;

export const setApiBaseUrl = (url) => {
  if (!url) return;
  API_BASE_URL = url.endsWith('/api/v1') ? url : `${url.replace(/\/+$/, '')}/api/v1`;
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem('admin_kaval_custom_api_url', API_BASE_URL);
    }
  } catch (e) {}
};

/**
 * Returns fully qualified URL for media files stored on the server
 */
export const resolveMediaUrl = (pathOrUrl) => {
  if (!pathOrUrl) return null;
  if (pathOrUrl.startsWith('http://') || pathOrUrl.startsWith('https://')) {
    return pathOrUrl;
  }
  const cleanPath = pathOrUrl.startsWith('/') ? pathOrUrl : `/${pathOrUrl}`;
  const hostBase = API_BASE_URL.replace(/\/api\/v1\/?$/, '');
  return `${hostBase}${cleanPath}`;
};

/**
 * Returns full URL for SSE live stream
 */
export const getLiveStreamUrl = () => {
  return `${API_BASE_URL}/live-stream`;
};

/**
 * Ensures an authenticated session exists with the Central PostgreSQL Backend.
 * Automatically provisions admin session (sanjeevbalraj) if token is missing.
 */
export const ensureAuthenticated = async () => {
  if (authToken) return authToken;

  const tryUrls = [
    API_BASE_URL,
    ...CANDIDATE_IPS.map((ip) => (Platform.OS === 'android' ? `http://${ip}:5000/api/v1` : 'http://localhost:5000/api/v1')),
  ];
  const uniqueUrls = Array.from(new Set(tryUrls));

  for (const baseUrl of uniqueUrls) {
    try {
      const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
      const timeoutId = controller ? setTimeout(() => controller.abort(), 1200) : null;
      const res = await fetch(`${baseUrl}/auth/admin-demo-token`, {
        headers: {
          'Content-Type': 'application/json',
          'ngrok-skip-browser-warning': 'true',
        },
        signal: controller?.signal,
      });
      if (timeoutId) clearTimeout(timeoutId);

      if (res.ok) {
        const data = await res.json();
        if (data && data.token) {
          API_BASE_URL = baseUrl;
          setAuthToken(data.token);
          return authToken;
        }
      }
    } catch (err) {}
  }

  // Secondary fallback: login endpoint
  for (const baseUrl of uniqueUrls) {
    try {
      const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
      const timeoutId = controller ? setTimeout(() => controller.abort(), 1200) : null;
      const res = await fetch(`${baseUrl}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'ngrok-skip-browser-warning': 'true',
        },
        body: JSON.stringify({ username: 'sanjeevbalraj', password: 'adminsanjeev' }),
        signal: controller?.signal,
      });
      if (timeoutId) clearTimeout(timeoutId);

      if (res.ok) {
        const data = await res.json();
        if (data && data.token) {
          API_BASE_URL = baseUrl;
          setAuthToken(data.token);
          return authToken;
        }
      }
    } catch (err) {}
  }

  return authToken;
};

/**
 * Generic API request wrapper with JWT token attachment and JSON parsing
 */
export const apiRequest = async (endpoint, method = 'GET', body = null) => {
  await ensureAuthenticated();

  const headers = {
    'Content-Type': 'application/json',
    'ngrok-skip-browser-warning': 'true',
  };

  if (authToken) {
    headers['Authorization'] = `Bearer ${authToken}`;
  }

  const cleanEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  let url = endpoint.startsWith('http') ? endpoint : `${API_BASE_URL}${cleanEndpoint}`;

  const config = {
    method,
    headers,
  };

  if (body && (method === 'POST' || method === 'PUT' || method === 'PATCH' || method === 'DELETE')) {
    config.body = JSON.stringify(body);
  }

  try {
    let response = await fetch(url, config);
    let data = await response.json().catch(() => ({}));

    // Auto-recover from stale/expired JWT cached in localStorage
    if (response.status === 401) {
      setAuthToken(null);
      const freshToken = await ensureAuthenticated();
      if (freshToken) {
        config.headers = {
          ...config.headers,
          Authorization: `Bearer ${freshToken}`,
        };
        response = await fetch(url, config);
        data = await response.json().catch(() => ({}));
      }
    }

    if (!response.ok) {
      const errorMsg = data.message || `Request failed with status ${response.status}`;
      throw new Error(errorMsg);
    }

    return data;
  } catch (err) {
    // If primary URL failed, try candidate fallbacks once
    for (const altIp of CANDIDATE_IPS) {
      const altBase = Platform.OS === 'android' ? `http://${altIp}:5000/api/v1` : 'http://localhost:5000/api/v1';
      if (altBase === API_BASE_URL) continue;
      const altUrl = `${altBase}${cleanEndpoint}`;
      try {
        const res2 = await fetch(altUrl, config);
        const data2 = await res2.json().catch(() => ({}));
        if (res2.ok) {
          API_BASE_URL = altBase;
          return data2;
        }
      } catch (e2) {}
    }
    throw err;
  }
};

export const apiGet = (endpoint) => apiRequest(endpoint, 'GET');
export const apiPost = (endpoint, body) => apiRequest(endpoint, 'POST', body);
export const apiPatch = (endpoint, body) => apiRequest(endpoint, 'PATCH', body);
export const apiDelete = (endpoint, body) => apiRequest(endpoint, 'DELETE', body);
