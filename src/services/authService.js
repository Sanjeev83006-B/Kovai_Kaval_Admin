import { API_BASE_URL, setAuthToken } from './apiClient';

/**
 * Authentication Service
 * Authenticates directly against the central Node.js + PostgreSQL Backend.
 */
export const login = async (username, password) => {
  if (!username || !password) {
    throw new Error('Please enter both username and password.');
  }

  try {
    const res = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        username: username.trim(),
        password: password,
      }),
    });

    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      throw new Error(data.message || 'Invalid username or password.');
    }

    if (data.token) {
      setAuthToken(data.token);
    }

    return {
      success: true,
      user: data.user,
      token: data.token,
    };
  } catch (err) {
    throw new Error(err.message || 'Unable to connect to Central Police Server. Check network.');
  }
};

export const requestPasswordReset = async (username) => {
  if (!username) {
    throw new Error('Please enter your username or registered phone.');
  }
  try {
    const res = await fetch(`${API_BASE_URL}/auth/forgot-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier: username.trim() }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.message || 'Failed to initiate password reset.');
    }
    return {
      success: true,
      message: data.message || 'OTP generated and logged securely to database.',
    };
  } catch (err) {
    throw new Error(err.message || 'Network error requesting password reset.');
  }
};

export const verifyOtpAndResetPassword = async (username, otp, newPassword) => {
  if (!username || !otp || !newPassword) {
    throw new Error('Username, OTP, and new password are required.');
  }
  if (newPassword.length < 6) {
    throw new Error('Password must be at least 6 characters long.');
  }

  try {
    const res = await fetch(`${API_BASE_URL}/auth/reset-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        identifier: username.trim(),
        otp: otp.trim(),
        newPassword: newPassword,
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.message || 'Invalid or expired OTP.');
    }
    return {
      success: true,
      message: data.message || 'Password reset successfully. Please login with new credentials.',
    };
  } catch (err) {
    throw new Error(err.message || 'Network error verifying reset OTP.');
  }
};

export const resendOtp = async (username) => {
  return requestPasswordReset(username);
};
