import api from '@/api/axios';

export default {
    // Proxy S2S a través del backend de SADEC (lee cookie HttpOnly sadec_sso_token)
    searchUsers(query: string) {
        return api.get('/users/search', {
            params: { q: query }
        });
    },

    getMyProfile() {
        return api.get('/me');
    }
};
