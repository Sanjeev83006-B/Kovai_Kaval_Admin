/**
 * Kovai Kaval (Citizen Application) Central API Client
 * Connects directly to the Central Police Express Backend & PostgreSQL Database.
 */

(function() {
  function getBackendBaseUrl() {
    try {
      var saved = localStorage.getItem('TNP_API_BASE_URL');
      if (saved && saved.indexOf('ngrok-free.app') === -1) return saved;
    } catch (e) {}

    if (typeof window !== 'undefined' && window.location) {
      var host = window.location.hostname;
      if (host === 'localhost' || host === '127.0.0.1') {
        return 'http://localhost:5000/api/v1';
      }
      if (host && host !== '') {
        return window.location.protocol + '//' + host + ':5000/api/v1';
      }
    }

    // Default for Android WebView (ADB reverse active on port 5000) or LAN IP
    return 'http://127.0.0.1:5000/api/v1';
  }

  var API_BASE_URL = getBackendBaseUrl();
  if (typeof window !== 'undefined') {
    window.API_BASE_URL = API_BASE_URL;
  }

  function setApiBaseUrl(url) {
    API_BASE_URL = url;
    if (typeof window !== 'undefined') {
      window.API_BASE_URL = url;
    }
    try { localStorage.setItem('TNP_API_BASE_URL', url); } catch (e) {}
  }

  var citizenAuthToken = null;
  try {
    citizenAuthToken = localStorage.getItem('tnp_citizen_token');
  } catch (e) {}

  function setCitizenToken(token) {
    citizenAuthToken = token;
    try { localStorage.setItem('tnp_citizen_token', token); } catch (e) {}
  }

  function getCitizenToken() {
    return citizenAuthToken;
  }

  async function ensureCitizenAuthenticated() {
    if (citizenAuthToken) return citizenAuthToken;
    try {
      var res = await fetch(API_BASE_URL + '/auth/citizen-quick-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });
      var data = await res.json();
      if (data && data.token) {
        setCitizenToken(data.token);
        return data.token;
      }
    } catch (err) {
      // If 127.0.0.1 failed, try LAN host fallback
      if (API_BASE_URL.indexOf('127.0.0.1') !== -1 || API_BASE_URL.indexOf('localhost') !== -1) {
        try {
          var fallbackUrl = 'http://10.150.184.182:5000/api/v1';
          var res2 = await fetch(fallbackUrl + '/auth/citizen-quick-login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
          });
          var data2 = await res2.json();
          if (data2 && data2.token) {
            setApiBaseUrl(fallbackUrl);
            setCitizenToken(data2.token);
            return data2.token;
          }
        } catch (e2) {}
      }
      console.warn('[CITIZEN API CLIENT] Quick login notice:', err.message);
    }
    return citizenAuthToken;
  }

  async function apiRequest(endpoint, method, body) {
    method = method || 'GET';
    await ensureCitizenAuthenticated();

    var url = endpoint.startsWith('http') ? endpoint : API_BASE_URL + (endpoint.startsWith('/') ? '' : '/') + endpoint;
    var headers = { 'Content-Type': 'application/json', 'ngrok-skip-browser-warning': 'true' };
    if (citizenAuthToken) {
      headers['Authorization'] = 'Bearer ' + citizenAuthToken;
    }

    var config = { method: method, headers: headers };
    if (body && (method === 'POST' || method === 'PUT' || method === 'PATCH')) {
      config.body = JSON.stringify(body);
    }

    try {
      var res = await fetch(url, config);
      var json = await res.json().catch(function() { return {}; });
      if (!res.ok) {
        throw new Error(json.message || 'Request failed with HTTP ' + res.status);
      }
      return json;
    } catch (err) {
      // If localhost failed, try LAN host fallback once
      if ((url.indexOf('127.0.0.1') !== -1 || url.indexOf('localhost') !== -1) && API_BASE_URL.indexOf('10.150.184.182') === -1) {
        var altBase = 'http://10.150.184.182:5000/api/v1';
        var altUrl = endpoint.startsWith('http') ? endpoint : altBase + (endpoint.startsWith('/') ? '' : '/') + endpoint;
        try {
          var res2 = await fetch(altUrl, config);
          var json2 = await res2.json().catch(function() { return {}; });
          if (res2.ok) {
            setApiBaseUrl(altBase);
            return json2;
          }
        } catch (e3) {}
      }
      throw err;
    }
  }

  window.TnpApi = {
    getBaseUrl: function() { return API_BASE_URL; },
    setBaseUrl: setApiBaseUrl,
    getToken: getCitizenToken,
    setToken: setCitizenToken,
    ensureAuth: ensureCitizenAuthenticated,

    loginCitizen: async function(phone) {
      var res = await apiRequest('/auth/citizen-login', 'POST', { phone: phone });
      if (res && res.token) setCitizenToken(res.token);
      return res;
    },

    registerCitizen: async function(profile) {
      var res = await apiRequest('/auth/citizen-register', 'POST', profile);
      if (res && res.token) setCitizenToken(res.token);
      return res;
    },

    triggerSos: async function(telemetry) {
      return await apiRequest('/sos', 'POST', telemetry);
    },

    cancelSos: async function(sosId, reason, isFalseAlarm) {
      return await apiRequest('/sos/' + encodeURIComponent(sosId) + '/cancel', 'PATCH', { 
        reason: reason || 'Citizen marked safe',
        isFalseAlarm: !!isFalseAlarm,
        status: isFalseAlarm ? 'FALSE_ALARM' : 'RESOLVED'
      });
    },

    submitServiceRequest: async function(payload) {
      return await apiRequest('/service-requests', 'POST', payload);
    },

    getMyRequests: async function() {
      return await apiRequest('/service-requests', 'GET');
    },

    searchApplication: async function(tokenOrId) {
      try {
        return await apiRequest('/service-requests/' + encodeURIComponent(tokenOrId), 'GET');
      } catch (err) {
        // Fallback directly to locked-homes
        return await apiRequest('/locked-homes/' + encodeURIComponent(tokenOrId), 'GET');
      }
    },

    confirmReturn: async function(idOrToken) {
      return await apiRequest('/locked-homes/' + encodeURIComponent(idOrToken) + '/return', 'PATCH');
    },

    extendPlan: async function(idOrToken, newDate, newTime) {
      return await apiRequest('/service-requests/' + encodeURIComponent(idOrToken) + '/status', 'PATCH', {
        status: 'SURVEILLANCE_ACTIVE',
        newEndDate: newDate,
        newEndTime: newTime,
        endDate: newDate,
        endTime: newTime,
        remarks: 'Travel plan extended by citizen to ' + newDate + ' ' + (newTime || '')
      });
    },

    cancelPlan: async function(idOrToken, reason) {
      try {
        return await apiRequest('/service-requests/' + encodeURIComponent(idOrToken) + '/status', 'PATCH', {
          status: 'CLOSED',
          remarks: reason || 'Surveillance cancelled by citizen'
        });
      } catch (err) {
        try {
          return await apiRequest('/locked-homes/' + encodeURIComponent(idOrToken) + '/status', 'PATCH', {
            status: 'CLOSED',
            remarks: reason || 'Surveillance cancelled by citizen'
          });
        } catch (e2) {
          if (err.message && (err.message.includes('404') || err.message.includes('not found') || err.message.includes('Record not found'))) {
            return { success: true, localOnly: true, message: 'Local pass cancelled' };
          }
          throw err;
        }
      }
    },

    getNews: async function() {
      return await apiRequest('/news', 'GET');
    },

    getStations: async function() {
      return await apiRequest('/stations', 'GET');
    },

    submitWomenSafetyRequest: async function(payload) {
      return await apiRequest('/women-safety', 'POST', payload);
    },

    submitSeniorCitizenRequest: async function(payload) {
      return await apiRequest('/senior-citizens', 'POST', payload);
    },

    submitEventPermission: async function(payload) {
      return await apiRequest('/event-permissions', 'POST', payload);
    },

    submitSafetySupport: async function(payload) {
      return await apiRequest('/safety-support', 'POST', payload);
    },

    submitIncident: async function(payload) {
      return await apiRequest('/incidents', 'POST', payload);
    }
  };

  ensureCitizenAuthenticated().then(function() {
    console.log('[TnpApi] Central Backend connected: ' + API_BASE_URL);
  });
})();
