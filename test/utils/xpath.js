/**
 * Quote a value for use inside an XPath expression.
 *
 * @param {string} value
 */
export function xpathLiteral(value) {
    if (!value.includes('"')) {
        return `"${value}"`;
    }

    const parts = value.split('"').map(part => `"${part}"`);

    return `concat(${parts.join(`, '"', `)})`;
}
