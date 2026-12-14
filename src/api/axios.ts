import axios, { type AxiosResponse, type AxiosError } from 'axios';
import { AUTH_KEYS } from '../utils/auth-keys';

declare module 'axios' {
    export interface AxiosRequestConfig {
        _skipAuthRedirect?: boolean;
    }
    export interface InternalAxiosRequestConfig {
        _skipAuthRedirect?: boolean;
    }
}

// Cliente para la App Hija (Cookies HttpOnly + Double-Submit CSRF prefijado)
const api = axios.create({
    baseURL: `${import.meta.env.VITE_API_URL}/api`,
    withCredentials: true,
    withXSRFToken: true,
    xsrfCookieName: AUTH_KEYS.XSRF_COOKIE,
    xsrfHeaderName: 'X-XSRF-TOKEN',
    headers: {
        'Accept': 'application/json'
    }
});

// --- INTERCEPTOR DE RESPONSE (Llegada) ---
api.interceptors.response.use(
    (response: AxiosResponse) => response,
    (error: AxiosError) => {
        const skipRedirect = Boolean(error.config?._skipAuthRedirect);

        if (error.response && error.response.status === 401 && !skipRedirect) {
            // Evitar bucles de redirección (Cerrojo SSO)
            if (!sessionStorage.getItem(AUTH_KEYS.SSO_LOCK)) {
                sessionStorage.setItem(AUTH_KEYS.SSO_LOCK, 'true');
                sessionStorage.removeItem(AUTH_KEYS.USER_DATA);

                import('@/services/AuthService').then(module => {
                    module.default.login();
                });
            }
        }
        return Promise.reject(error);
    }
);

export default api;
