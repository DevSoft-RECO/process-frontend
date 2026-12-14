/**
 * Utilidades de seguridad para prevenir XSS y reverse tabnabbing en el frontend.
 */

export function escapeHtml(value: unknown): string {
    if (value === null || value === undefined) return '';
    return String(value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

export function sanitizeHttpUrl(rawUrl: unknown): string | null {
    if (typeof rawUrl !== 'string') return null;
    const trimmed = rawUrl.trim();
    if (!trimmed) return null;

    if (trimmed.startsWith('blob:')) {
        return trimmed;
    }

    try {
        const parsed = new URL(trimmed, window.location.origin);
        if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
            return parsed.href;
        }
    } catch {
        return null;
    }

    return null;
}

export function openSafeUrl(rawUrl: unknown): Window | null {
    const safeUrl = sanitizeHttpUrl(rawUrl);
    if (!safeUrl) {
        console.warn('URL bloqueada por protocolo no permitido:', rawUrl);
        return null;
    }
    return window.open(safeUrl, '_blank', 'noopener,noreferrer');
}
