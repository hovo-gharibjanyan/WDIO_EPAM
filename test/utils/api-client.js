const API_URL = 'https://api.practicesoftwaretesting.com';

/**
 * Call the Toolshop REST API (used only for test setup and cleanup).
 */
export async function apiRequest(path, { method = 'GET', body, token } = {}) {
    const headers = { Accept: 'application/json' };

    if (body) {
        headers['Content-Type'] = 'application/json';
    }

    if (token) {
        headers.Authorization = `Bearer ${token}`;
    }

    const response = await fetch(`${API_URL}${path}`, {
        method,
        headers,
        body: body && JSON.stringify(body)
    });

    const text = await response.text();

    if (!response.ok) {
        throw new Error(`${method} ${path} failed: ${response.status} ${text}`);
    }

    return text ? JSON.parse(text) : null;
}
