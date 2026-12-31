// HttpOnly-cookie authentication utility

import cookie from 'js-cookie';
import API_URL from '../config';

export const isLoggedIn = () => {
  const isValid = cookie.get('verifiedSession');
  if (isValid) {
    return true;
  } else {
    return false;
  }
};

// Get the current logged-in user's name from cookies
export const getUserName = () => {
  return cookie.get('_loginname') || null;
};

export const getUserEmail = () => {
  return cookie.get('_loginemail') || null;
};

export const clearCookie = () => {
  const cookieOptions = { path: '/' };
  cookie.remove('_rtok', cookieOptions);
  cookie.remove('_loginname', cookieOptions);
  cookie.remove('verifiedSession', cookieOptions);
  cookie.remove('_loginemail', cookieOptions);
  cookie.remove('_companycode', cookieOptions);
  cookie.remove('_companyname', cookieOptions);
  cookie.remove('_accountstatus', cookieOptions);
  cookie.remove('_role', cookieOptions);
  cookie.remove('_aichat', cookieOptions);
}

// Log in the user and set cookies with enhanced options and error handling
// tenant: { role, companyCode, companyName, aiChatEnabled } (optional)
export const login = ({ age, name, email, tenant, redirectUrl = "/atcportal" }) => {
  if (!age || !name) {
    // eslint-disable-next-line no-console
    console.error("Missing required login parameters");
    return;
  }
  // Check if running on localhost for development
  const isLocalhost = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
  const cookieOptions = {
    expires: age,
    secure: !isLocalhost,
    sameSite: 'Strict',
    path: '/',
  };
  cookie.set('_loginname', name, cookieOptions);
  if (email) {
    cookie.set('_loginemail', email, cookieOptions);
  }
  if (tenant) {
    if (tenant.role) cookie.set('_role', tenant.role, cookieOptions);
    if (tenant.companyCode) cookie.set('_companycode', tenant.companyCode, cookieOptions);
    if (tenant.companyName) cookie.set('_companyname', tenant.companyName, cookieOptions);
    if (typeof tenant.aiChatEnabled === 'boolean') {
      cookie.set('_aichat', tenant.aiChatEnabled ? '1' : '0', cookieOptions);
    }
  }
  // Session cookie for quick session check (shorter expiry)
  cookie.set('verifiedSession', true, {
    expires: 300,
    secure: !isLocalhost,
    sameSite: 'Strict',
    path: '/',
  });
  window.location.replace(redirectUrl);
};

export const logout = async (redirectUrl = "/login") => {
  clearCookie();
  try {
    await fetch(`${API_URL}/logout`, {
      method: 'POST',
      credentials: 'include',
    });
  } catch (error) {
    console.error('Could not confirm server logout:', error);
  }
  window.location.replace(redirectUrl);
};

export const getToken = () => null;
