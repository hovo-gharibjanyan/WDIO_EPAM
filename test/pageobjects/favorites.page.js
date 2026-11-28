import BasePage from './base.page.js';

class FavoritesPage extends BasePage {

    constructor() {
        super('/account/favorites');
    }

    // =========================
    // LOCATORS
    // =========================

    get pageTitle() {
        return $('[data-test="page-title"]');
    }

    get favoriteCards() {
        return $$('[data-test^="favorite-"]');
    }

    // =========================
    // OPEN PAGE
    // =========================

    async open() {
        await super.open();

        await this.pageTitle.waitForDisplayed({
            timeout: 15000
        });
    }

    // =========================
    // FAVORITE PRODUCTS
    // =========================

    async getProductCards(productName) {
        const matches = [];

        for (const card of await this.favoriteCards) {
            const name = await this.getTrimmedText(
                card.$('[data-test="product-name"]')
            );

            if (name === productName) {
                matches.push(card);
            }
        }

        return matches;
    }

    async getProductCount(productName) {
        return (await this.getProductCards(productName)).length;
    }

    async waitForProduct(productName) {
        await browser.waitUntil(
            async () => (await this.getProductCount(productName)) === 1,
            {
                timeout: 15000,
                timeoutMsg: `${productName} was not found in favorites`
            }
        );
    }

    // =========================
    // REMOVE FAVORITE
    // =========================

    async removeProductIfPresent(productName) {
        let cards = await this.getProductCards(productName);

        while (cards.length > 0) {
            const previousCount = cards.length;

            await cards[0].$('[data-test="delete"]').click();

            await browser.waitUntil(
                async () =>
                    (await this.getProductCount(productName)) < previousCount,
                {
                    timeout: 15000,
                    timeoutMsg: `Could not remove ${productName} from favorites`
                }
            );

            cards = await this.getProductCards(productName);
        }
    }

    /**
     * Precondition step: open favorites, wait until the product
     * is listed, then remove it.
     *
     * @param {string} productName
     */
    async removeProduct(productName) {
        await this.open();
        await this.waitForProduct(productName);
        await this.removeProductIfPresent(productName);
    }
}

export default new FavoritesPage();
