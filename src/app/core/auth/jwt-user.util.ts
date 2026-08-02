import { AuthUser } from '../api/models/user.models';

export function parseUserFromToken(token: string): AuthUser | null {
    const payload = decodeJwtPayload(token);
    const role = normalizeRole(payload?.['role']);

    if (!payload || !role) {
        return null;
    }

    const id = asString(payload['sub']);
    const email = asString(payload['email']);

    return {
        role,
        ...(id ? { id } : {}),
        ...(email ? { email } : {}),
    };
}

function decodeJwtPayload(token: string): Record<string, unknown> | null {
    const tokenParts = token.split('.');

    if (tokenParts.length < 2 || typeof atob !== 'function') {
        return null;
    }

    const payloadSegment = tokenParts[1];

    try {
        const normalized = payloadSegment.replace(/-/g, '+').replace(/_/g, '/');
        const base64 = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, '=');
        const payloadJson = atob(base64);

        return JSON.parse(payloadJson) as Record<string, unknown>;
    } catch {
        return null;
    }
}

function asString(value: unknown): string | undefined {
    return typeof value === 'string' && value.length > 0 ? value : undefined;
}

function isRole(value: unknown): value is AuthUser['role'] {
    return value === 'GUEST' || value === 'EDITOR' || value === 'ADMIN';
}

function normalizeRole(value: unknown): AuthUser['role'] | null {
    if (typeof value !== 'string') {
        return null;
    }

    const normalized = value.toUpperCase();
    return isRole(normalized) ? normalized : null;
}
