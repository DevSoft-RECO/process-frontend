import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import AuthService from '../services/AuthService'
import api from '../api/axios'
import { getAvatarUrl } from '../utils/imageUtils'
import { AUTH_KEYS } from '../utils/auth-keys'
import Echo from 'laravel-echo'
import Pusher from 'pusher-js'

export interface User {
    [key: string]: any;
    roles?: string[];
    permissions?: string[];
    permisos?: string[];
    avatar?: string;
}

export const useAuthStore = defineStore('auth', () => {
    // --- STATE ---
    const user = ref<User | null>(JSON.parse(sessionStorage.getItem(AUTH_KEYS.USER_DATA) || 'null'))
    const processingSSO = ref<boolean>(false)
    const isReady = ref<boolean>(false)
    const isForbidden = ref<boolean>(false)

    // --- VARIABLES REACTIVAS DE SOCKETS Y CONTROL DE INACTIVIDAD ---
    const echoInstance = ref<any>(null)
    const showInactivityModal = ref<boolean>(false)
    const inactivitySessionId = ref<string | null>(null)
    const inactivityCountdown = ref<number>(300)
    const isHeartbeatLoading = ref<boolean>(false)
    let countdownTimerId: ReturnType<typeof setInterval> | null = null

    // --- GETTERS ---
    const userAvatar = computed(() => {
        return getAvatarUrl(user.value?.avatar)
    })

    // --- ACTIONS ---

    async function login(redirectTo: string | null = null): Promise<void> {
        if (processingSSO.value) return
        processingSSO.value = true

        if (redirectTo) {
            sessionStorage.setItem(AUTH_KEYS.AUTH_REDIRECT, String(redirectTo))
        }

        await AuthService.login()
    }

    async function handlePKCECallback(code: string): Promise<void> {
        const verifier = sessionStorage.getItem(AUTH_KEYS.PKCE_VERIFIER)

        if (!verifier) {
            throw new Error('No se encontró el verifier PKCE en sessionStorage.')
        }

        await api.post(
            '/sso/exchange',
            {
                code,
                code_verifier: verifier
            },
            { _skipAuthRedirect: true }
        )

        sessionStorage.removeItem(AUTH_KEYS.PKCE_VERIFIER)
        sessionStorage.removeItem(AUTH_KEYS.SSO_LOCK)
        processingSSO.value = false

        await fetchUser(true)

        if (!isForbidden.value && user.value) {
            initSessionSocket()
        }
    }

    async function returnToPortal(): Promise<void> {
        disconnectSessionSocket()
        user.value = null
        isReady.value = false
        isForbidden.value = false
        await AuthService.logoutDaughterOnly()
        const motherAppUrl = import.meta.env.VITE_MOTHER_APP_URL || 'http://localhost:5173'
        window.location.href = motherAppUrl
    }

    async function logout(): Promise<void> {
        disconnectSessionSocket()
        user.value = null
        isReady.value = false
        isForbidden.value = false
        await AuthService.logout()
    }

    async function fetchUser(force = false): Promise<void> {
        if (!force && isReady.value && user.value) {
            return
        }

        try {
            const response = await api.get('/me', { _skipAuthRedirect: true })
            const userData = response.data

            user.value = userData
            isForbidden.value = false
            sessionStorage.setItem(AUTH_KEYS.USER_DATA, JSON.stringify(userData))
            sessionStorage.removeItem(AUTH_KEYS.SSO_LOCK)
            initSessionSocket()
        } catch (error: any) {
            const status = error?.response?.status
            user.value = null
            sessionStorage.removeItem(AUTH_KEYS.USER_DATA)

            if (status === 403) {
                isForbidden.value = true
            } else {
                isForbidden.value = false
                console.warn('Sesión no válida o expirada al consultar /api/me', error)
            }
        } finally {
            isReady.value = true
        }
    }

    function hasPermission(permission: string): boolean {
        if (!user.value) return false

        if (user.value.roles && user.value.roles.includes('Super Admin')) return true

        const userPerms = user.value.permissions || user.value.permisos || []
        if (Array.isArray(userPerms)) {
            return userPerms.includes(permission)
        }

        return false
    }

    function hasRole(role: string): boolean {
        if (!user.value) return false
        return !!(user.value.roles && user.value.roles.includes(role))
    }

    async function checkAuth(): Promise<void> {
        await fetchUser()
    }

    // --- MÉTODOS DE SOCKETS Y CIERRE (Proxy S2S vía Backend Hija) ---
    function initSessionSocket(): void {
        if (!user.value) return
        if (echoInstance.value) return

        ;(window as any).Pusher = Pusher

        const reverbScheme = import.meta.env.VITE_REVERB_SCHEME || 'http'
        const reverbPort = Number(import.meta.env.VITE_REVERB_PORT) || 8082

        echoInstance.value = new Echo({
            broadcaster: 'reverb',
            key: import.meta.env.VITE_REVERB_APP_KEY,
            wsHost: import.meta.env.VITE_REVERB_HOST || 'localhost',
            wsPort: reverbPort,
            wssPort: reverbPort,
            forceTLS: reverbScheme === 'https',
            enabledTransports: ['ws', 'wss'],
            authorizer: (channel: any) => ({
                authorize: (socketId: string, callback: (error: boolean, data: any) => void) => {
                    api.post(
                        '/broadcasting/auth',
                        {
                            socket_id: socketId,
                            channel_name: channel.name
                        },
                        { _skipAuthRedirect: true }
                    )
                        .then((response) => callback(false, response.data))
                        .catch((error) => callback(true, error?.response || error))
                }
            })
        })

        echoInstance.value
            .private(`user.${user.value.id}`)
            .listen('.InactivityExpiringSoon', (e: any) => {
                inactivitySessionId.value = e.sessionId
                inactivityCountdown.value = Math.round(e.remainingSeconds) || 300
                showInactivityModal.value = true
                startLocalCountdown()
            })
            .listen('.SessionRenewed', (e: any) => {
                if (inactivitySessionId.value === e.sessionId) {
                    showInactivityModal.value = false
                    stopLocalCountdown()
                }
            })
            .listen('.SessionForceClosed', async () => {
                stopLocalCountdown()
                disconnectSessionSocket()
                await AuthService.logoutDaughterOnly()
                const motherAppUrl = import.meta.env.VITE_MOTHER_APP_URL || 'http://localhost:5173'
                window.location.href = `${motherAppUrl}/login?session_expired=true`
            })
            .error(async (error: any) => {
                console.warn('Error de autorización en canal de sockets:', error)
                if (error && (error.status === 401 || error.status === 403)) {
                    stopLocalCountdown()
                    disconnectSessionSocket()
                    await AuthService.logoutDaughterOnly()
                    const motherAppUrl = import.meta.env.VITE_MOTHER_APP_URL || 'http://localhost:5173'
                    window.location.href = `${motherAppUrl}/login?session_expired=true`
                }
            })
    }

    function disconnectSessionSocket(): void {
        if (echoInstance.value) {
            echoInstance.value.disconnect()
            echoInstance.value = null
        }
        showInactivityModal.value = false
        inactivitySessionId.value = null
        stopLocalCountdown()
    }

    function startLocalCountdown(): void {
        if (countdownTimerId) clearInterval(countdownTimerId)
        countdownTimerId = setInterval(async () => {
            if (inactivityCountdown.value > 0) {
                inactivityCountdown.value--
            } else {
                stopLocalCountdown()
                await AuthService.logoutDaughterOnly()
                const motherAppUrl = import.meta.env.VITE_MOTHER_APP_URL || 'http://localhost:5173'
                window.location.href = `${motherAppUrl}/login?session_expired=true`
            }
        }, 1000)
    }

    function stopLocalCountdown(): void {
        if (countdownTimerId) {
            clearInterval(countdownTimerId)
            countdownTimerId = null
        }
    }

    async function sendHeartbeatPing(): Promise<void> {
        if (!inactivitySessionId.value || isHeartbeatLoading.value) return
        isHeartbeatLoading.value = true
        try {
            await api.post('/sso/heartbeat', {
                session_id: inactivitySessionId.value
            })

            showInactivityModal.value = false
            stopLocalCountdown()
        } catch (err) {
            console.error('Error al enviar ping de heartbeat:', err)
            await logout()
        } finally {
            isHeartbeatLoading.value = false
        }
    }

    return {
        user,
        processingSSO,
        isReady,
        isForbidden,
        userAvatar,
        login,
        handlePKCECallback,
        returnToPortal,
        logout,
        fetchUser,
        checkAuth,
        hasPermission,
        hasRole,
        // Sockets e Inactividad
        echoInstance,
        showInactivityModal,
        inactivitySessionId,
        inactivityCountdown,
        isHeartbeatLoading,
        initSessionSocket,
        disconnectSessionSocket,
        sendHeartbeatPing
    }
})
