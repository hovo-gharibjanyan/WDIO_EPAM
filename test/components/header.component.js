import BaseComponent from './base.component.js';

export default class Header extends BaseComponent {

    // =========================
    // LOCATORS
    // =========================

    get navMenu() {
        return $('[data-test="nav-menu"]');
    }

    get signInLink() {
        return $('[data-test="nav-sign-in"]');
    }

    get cartCounter() {
        return $('[data-test="cart-quantity"]');
    }

    // =========================
    // STATE
    // =========================

    // The header always shows either "Sign in" (guest) or the user menu.
    async waitForLoaded() {
        await browser.waitUntil(
            async () =>
                (await this.signInLink.isDisplayed()) ||
                (await this.navMenu.isDisplayed()),
            {
                timeout: 15000,
                timeoutMsg: 'Header did not render'
            }
        );
    }

    // =========================
    // CART COUNTER
    // =========================

    async getCartCount() {
        // Without this wait '0' can be read before the header is rendered.
        await this.waitForLoaded();

        if (!(await this.cartCounter.isExisting())) {
            return 0;
        }

        return Number(await this.getTrimmedText(this.cartCounter));
    }

    async waitForCartCount(expectedCount) {
        await browser.waitUntil(
            async () => (await this.getCartCount()) === expectedCount,
            {
                timeout: 15000,
                timeoutMsg: `Cart counter did not become ${expectedCount}`
            }
        );
    }
}
