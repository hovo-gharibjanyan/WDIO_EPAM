import BasePage from './base.page.js';
import ProductsPage from './products.page.js';
import ProductDetailsPage from './product-details.page.js';

// Product used only to prepare the basket; not part of the test data.
const SEED_PRODUCT = 'Bolt Cutters';

class CartPage extends BasePage {

    constructor() {
        super('/checkout');
    }

    // =========================
    // LOCATORS
    // =========================

    get proceedButton() {
        return $('[data-test="proceed-1"]');
    }

    // =========================
    // ACTIONS
    // =========================

    /**
     * Precondition step: put `count` items into the basket and
     * return to the products page. Does nothing for count 0.
     *
     * @param {number} count
     */
    async seedCart(count) {
        if (count === 0) {
            return;
        }

        await ProductsPage.open();
        await ProductsPage.openProductByName(SEED_PRODUCT);

        await ProductDetailsPage.setQuantity(count);
        await ProductDetailsPage.addToCart();

        await this.header.waitForCartCount(count);
    }

    async proceedToCheckout() {
        await this.proceedButton.waitForClickable();
        await this.proceedButton.click();
    }
}

export default new CartPage();
