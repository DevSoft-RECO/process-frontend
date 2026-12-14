const PREFIX = import.meta.env.VITE_STORAGE_PREFIX || 'sadec_';

export const TAB_ID =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : `${Date.now()}_${Math.random().toString(36).slice(2)}`;

export const AUTH_KEYS = {
    USER_DATA: `${PREFIX}user_data`,
    PKCE_VERIFIER: `${PREFIX}pkce_verifier`,
    AUTH_REDIRECT: `${PREFIX}auth_redirect_to`,
    SSO_LOCK: `${PREFIX}is_redirecting_to_sso`,
    XSRF_COOKIE: `${PREFIX}xsrf_token`,
    LOGOUT_CHANNEL: `${PREFIX}auth_channel`
};
