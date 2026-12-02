import BasePage from './base.page.js';

class CartPage extends BasePage {

    constructor() {
        super('/checkout');
    }

    // =========================
    // LOCATORS
    // =========================

    get productTitles() {
        return $$('[data-test="product-title"]');
    }

    get productQuantities() {
        return $$('[data-test="product-quantity"]');
    }

    get proceedButton() {
        return $('[data-test="proceed-1"]');
    }

    // =========================
    // DATA
    // =========================

    /**
     * Basket lines as shown on the page.
     *
     * @returns {Promise<Array<{ name: string, quantity: number }>>}
     */
    async getLines() {
        await browser.waitUntil(
            async () => (await this.productTitles.length) > 0,
            { timeout: 15000, timeoutMsg: 'Basket lines did not load' }
        );

        const titles = await this.productTitles;
        const quantities = await this.productQuantities;
        const lines = [];

        for (let index = 0; index < await titles.length; index++) {
            lines.push({
                name: await this.getTrimmedText(titles[index]),
                quantity: Number(await quantities[index].getValue())
            });
        }

        return lines;
    }

    // =========================
    // ACTIONS
    // =========================

    async proceedToCheckout() {
        await this.proceedButton.waitForClickable();
        await this.proceedButton.click();
    }
}

export default new CartPage();
