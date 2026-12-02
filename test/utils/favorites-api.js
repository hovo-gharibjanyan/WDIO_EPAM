import { apiRequest } from './api-client.js';

/**
 * Cleanup: delete one product from the user's favorites through the API.
 * Other favorites of the account are left untouched.
 *
 * @param {{ email: string, password: string }} user
 * @param {string} productName
 */
export async function removeFavorite({ email, password }, productName) {
    const { access_token: token } = await apiRequest('/users/login', {
        method: 'POST',
        body: { email, password }
    });

    const favorites = await apiRequest('/favorites', { token });

    for (const favorite of favorites) {
        if (favorite.product.name === productName) {
            await apiRequest(`/favorites/${favorite.id}`, {
                method: 'DELETE',
                token
            });
        }
    }
}
