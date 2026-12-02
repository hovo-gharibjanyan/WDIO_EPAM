/**
 * "$1,299.00" or "1299.00" -> 1299
 *
 * @param {string} text
 * @returns {number}
 */
export function parsePrice(text) {
    const digits = text.replace(/[^0-9.]/g, '');
    const price = Number(digits);

    if (!digits || !Number.isFinite(price)) {
        throw new Error(`Invalid price: "${text}"`);
    }

    return price;
}
