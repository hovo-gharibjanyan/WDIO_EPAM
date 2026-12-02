import BasePage from './base.page.js';
import { xpathLiteral } from '../utils/xpath.js';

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
        return await $$(
            "//*[starts-with(@data-test,'favorite-')]" +
            "[.//*[@data-test='product-name' and " +
            `normalize-space()=${xpathLiteral(productName)}]]`
        );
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
     * Open the favorites page and remove the product.
     * Does nothing if the product does not show up in the list.
     *
     * @param {string} productName
     */
    async openAndRemoveProductIfPresent(productName) {
        await this.open();

        try {
            await this.waitForProduct(productName);
        } catch {
            return;
        }

        await this.removeProductIfPresent(productName);
    }
}

export default new FavoritesPage();
