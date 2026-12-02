import { apiRequest } from './api-client.js';

async function findProductId(name) {
    const { data } = await apiRequest(
        `/products/search?q=${encodeURIComponent(name)}`
    );

    const product = data.find(item => item.name === name);

    if (!product) {
        throw new Error(`Product not found through API: ${name}`);
    }

    return product.id;
}

/**
 * Precondition: a basket with one line per product, prepared through
 * the API and handed over to the browser session.
 *
 * @param {string[]} productNames
 */
export async function seedCart(productNames) {
    if (productNames.length === 0) {
        return;
    }

    const cart = await apiRequest('/carts', { method: 'POST' });

    for (const name of productNames) {
        await apiRequest(`/carts/${cart.id}`, {
            method: 'POST',
            body: { product_id: await findProductId(name), quantity: 1 }
        });
    }

    // sessionStorage can only be written once the site is open.
    await browser.url('/');
    await browser.execute(
        (cartId, quantity) => {
            sessionStorage.setItem('cart_id', cartId);
            sessionStorage.setItem('cart_quantity', String(quantity));
        },
        cart.id,
        productNames.length
    );
}
