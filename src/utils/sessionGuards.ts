import Swal from 'sweetalert2';
import { AUTH_KEYS, TAB_ID } from './auth-keys';
import { useAuthStore } from '@/stores/auth';
import AuthService from '@/services/AuthService';

let guardsInitialized = false;

export const startSessionGuards = () => {
    if (guardsInitialized) return;
    guardsInitialized = true;

    // ----------------------------------------------------
    // 1. SINCRONIZACIÓN DE LOGOUT ENTRE PESTAÑAS
    // ----------------------------------------------------
    try {
        const channel = new BroadcastChannel(AUTH_KEYS.LOGOUT_CHANNEL);
        channel.onmessage = (event: MessageEvent) => {
            if (event.data?.type === 'LOGOUT' && event.data?.sender !== TAB_ID) {
                const authStore = useAuthStore();
                authStore.disconnectSessionSocket();
                authStore.user = null;
                authStore.isReady = false;
                AuthService.logoutLocal();
                const motherAppUrl = import.meta.env.VITE_MOTHER_APP_URL || 'http://localhost:5173';
                window.location.href = motherAppUrl;
            }
        };
    } catch {
        // BroadcastChannel opcional según navegador
    }

    // ----------------------------------------------------
    // 2. EL AVISO DE CORTE DE JORNADA A LAS 5:50 PM
    // ----------------------------------------------------
    const now = new Date();
    const alertTime = new Date();
    alertTime.setHours(17, 50, 0, 0); // 5:50:00 PM
    const msUntilAlert = alertTime.getTime() - now.getTime();

    if (msUntilAlert > 0) {
        setTimeout(() => {
            const authStore = useAuthStore();
            if (authStore.user) {
                Swal.fire({
                    toast: true,
                    position: 'top-end',
                    icon: 'warning',
                    title: 'Jornada por finalizar',
                    text: 'Tu sesión se cerrará en 10 minutos. Por favor, guarda tus cambios.',
                    showConfirmButton: true,
                    confirmButtonText: 'Entendido',
                    confirmButtonColor: '#f59e0b',
                    timer: 60000
                });
            }
        }, msUntilAlert);
    }
};
