import BasePage from './base.page.js';
import { parsePrice } from '../utils/price.js';

class ProductDetailsPage extends BasePage {

    // =========================
    // PRODUCT LOCATORS
    // =========================

    get productName() {
        return $('[data-test="product-name"]');
    }

    get productPrice() {
        return $('[data-test="unit-price"]');
    }

    get productCategory() {
        return $('[aria-label="category"]');
    }

    get productBrand() {
        return $('[aria-label="brand"]');
    }

    // =========================
    // CART LOCATORS
    // =========================

    get quantityInput() {
        return $('[data-test="quantity"]');
    }

    get addToCartButton() {
        return $('[data-test="add-to-cart"]');
    }

    // =========================
    // FAVORITES LOCATORS
    // =========================

    get addToFavoritesButton() {
        return $('[data-test="add-to-favorites"]');
    }

    get favoriteErrorToast() {
        return $('.toast-error .toast-message');
    }

    get favoriteSuccessToast() {
        return $('.toast-success .toast-message');
    }

    // =========================
    // OPEN PAGE
    // =========================

    /**
     * Open product details by ID.
     *
     * @param {string} productId
     */
    async openById(productId) {

        if (typeof productId !== 'string' || !productId.trim()) {
            throw new Error('Product ID must be a non-empty string');
        }

        const path =
            `/product/${encodeURIComponent(productId.trim())}`;

        await super.open(path);

        await this.productName.waitForDisplayed({
            timeout: 10000,
            timeoutMsg: `Product ${productId} did not load`
        });
    }

    /**
     * Product ID taken from the current URL (/product/<id>).
     *
     * @returns {Promise<string>}
     */
    async getProductId() {
        await this.productName.waitForDisplayed();

        const currentUrl = await this.getCurrentUrl();

        const productId = new URL(currentUrl)
            .pathname
            .split('/')
            .filter(Boolean)
            .at(-1);

        if (!productId) {
            throw new Error(`No product ID in URL: ${currentUrl}`);
        }

        return productId;
    }

    // =========================
    // PRODUCT INFORMATION
    // =========================

    async getName() {
        await this.productName.waitForDisplayed();

        return await this.getTrimmedText(this.productName);
    }

    /**
     * @returns {Promise<number>}
     */
    async getPrice() {
        await this.productPrice.waitForDisplayed();

        return parsePrice(await this.getTrimmedText(this.productPrice));
    }

    async getCategory() {
        await this.productCategory.waitForDisplayed();

        return await this.getTrimmedText(
            this.productCategory
        );
    }

    async getBrand() {
        await this.productBrand.waitForDisplayed();

        return await this.getTrimmedText(
            this.productBrand
        );
    }

    // =========================
    // PRODUCT AVAILABILITY
    // =========================

    async isAvailableForPurchase() {
        const quantityEnabled =
            await this.quantityInput.isEnabled();

        const cartEnabled =
            await this.addToCartButton.isEnabled();

        return quantityEnabled && cartEnabled;
    }

    async waitForPurchaseAvailability() {
        await browser.waitUntil(
            async () => await this.isAvailableForPurchase(),
            {
                timeout: 10000,
                timeoutMsg:
                    'Product is not available for purchase: quantity ' +
                    'input or Add to cart button remained disabled'
            }
        );
    }

    // =========================
    // CART ACTIONS
    // =========================

    async setQuantity(quantity) {
        await this.quantityInput.waitForDisplayed({
            timeout: 10000
        });

        await this.waitForPurchaseAvailability();

        await this.quantityInput.setValue(
            String(quantity)
        );
    }

    async addToCart() {
        await this.addToCartButton.waitForDisplayed({
            timeout: 10000
        });

        await this.waitForPurchaseAvailability();

        await this.addToCartButton.waitForClickable({
            timeout: 10000
        });

        await this.addToCartButton.click();
    }

    // =========================
    // FAVORITES ACTIONS
    // =========================

    async addToFavorites() {
        // A notification left over from a previous step must not be
        // mistaken for the result of this click.
        await this.favoriteSuccessToast.waitForDisplayed({
            reverse: true,
            timeout: 15000
        });
        await this.favoriteErrorToast.waitForDisplayed({
            reverse: true,
            timeout: 15000
        });

        await this.addToFavoritesButton.waitForClickable({
            timeout: 10000
        });

        await this.addToFavoritesButton.click();
    }

    /**
     * Wait until the site answers an "add to favorites" click
     * with either a success or an error notification.
     */
    async waitForFavoriteResult() {
        await browser.waitUntil(
            async () =>
                (await this.favoriteSuccessToast.isDisplayed()) ||
                (await this.favoriteErrorToast.isDisplayed()),
            {
                timeout: 10000,
                timeoutMsg: 'No favorites notification appeared'
            }
        );
    }

    async getFavoriteSuccessMessage() {
        await this.favoriteSuccessToast.waitForDisplayed({
            timeout: 10000,
            timeoutMsg:
                'Favorites success notification did not appear'
        });

        return await this.getTrimmedText(
            this.favoriteSuccessToast
        );
    }

    async getFavoriteErrorMessage() {
        await this.favoriteErrorToast.waitForDisplayed({
            timeout: 10000,
            timeoutMsg:
                'Favorites error notification did not appear'
        });

        return await this.getTrimmedText(
            this.favoriteErrorToast
        );
    }
}

export default new ProductDetailsPage();
