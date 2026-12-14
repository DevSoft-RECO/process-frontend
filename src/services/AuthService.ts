import api from '../api/axios';
import { AUTH_KEYS, TAB_ID } from '../utils/auth-keys';

// Variables de entorno
const MOTHER_API_URL = import.meta.env.VITE_MOTHER_API_URL || 'http://localhost:8000';

export interface UserData {
    [key: string]: any;
}

export default {
    /**
     * 1. INICIAR LOGIN (Navegador - PKCE OAuth2)
     */
    async login(): Promise<void> {
        const { preparePKCE } = await import('../utils/auth-crypto');
        const challenge = await preparePKCE();
        const client_id = import.meta.env.VITE_CLIENT_ID;
        const redirect_uri = import.meta.env.VITE_REDIRECT_URI;

        const authUrl = new URL(`${MOTHER_API_URL}/oauth/authorize`);
        authUrl.searchParams.append('client_id', client_id);
        authUrl.searchParams.append('redirect_uri', redirect_uri);
        authUrl.searchParams.append('response_type', 'code');
        authUrl.searchParams.append('scope', '*');
        authUrl.searchParams.append('code_challenge', challenge);
        authUrl.searchParams.append('code_challenge_method', 'S256');
        authUrl.searchParams.append('v', Date.now().toString());

        // Anti-Race Condition: breve espera para asegurar persistencia en sessionStorage
        setTimeout(() => {
            window.location.href = authUrl.toString();
        }, 150);
    },

    /**
     * 2. CERRAR SESIÓN SOLO EN ESTA APP HIJA (Regresar al Portal Madre)
     */
    async logoutDaughterOnly(): Promise<void> {
        try {
            await api.post('/sso/logout', {}, { _skipAuthRedirect: true });
        } catch {
            // Si la cookie ya expiró, continuamos limpiando estado local
        }

        this.logoutLocal();

        try {
            const channel = new BroadcastChannel(AUTH_KEYS.LOGOUT_CHANNEL);
            channel.postMessage({ type: 'LOGOUT', sender: TAB_ID });
            channel.close();
        } catch {
            // BroadcastChannel opcional según navegador
        }
    },

    /**
     * 3. LOGOUT CENTRALIZADO (Hija + App Madre)
     */
    async logout(): Promise<void> {
        await this.logoutDaughterOnly();
        window.location.href = `${MOTHER_API_URL}/logout`;
    },

    /**
     * 4. LIMPIEZA LOCAL (Solo limpia claves en memoria/sessionStorage y purga legacy)
     */
    logoutLocal(): void {
        const keysToRemove = Object.values(AUTH_KEYS);
        keysToRemove.forEach(k => {
            sessionStorage.removeItem(k);
            localStorage.removeItem(k);
        });

        const legacyKeys = [
            'access_token',
            'user_data',
            'pkce_verifier',
            'auth_redirect_to',
            'yk_storage_version',
            `${import.meta.env.VITE_STORAGE_PREFIX || 'sadec_'}access_token`,
            `${import.meta.env.VITE_STORAGE_PREFIX || 'sadec_'}storage_version`
        ];
        legacyKeys.forEach(k => {
            sessionStorage.removeItem(k);
            localStorage.removeItem(k);
        });
    }
};
