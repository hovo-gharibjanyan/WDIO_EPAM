export default class Header {

    get navMenu() {
        return $('[data-test="nav-menu"]');
    }

    get signInLink() {
        return $('[data-test="nav-sign-in"]');
    }

    get cartCounter() {
        return $('[data-test="cart-quantity"]');
    }

    async getUserName() {
        await this.navMenu.waitForDisplayed();

        return (await this.navMenu.getText()).trim();
    }

    async isGuest() {
        return await this.signInLink.isDisplayed();
    }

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

    async getCartCount() {
        // Without this wait '0' can be read before the header is rendered.
        await this.waitForLoaded();

        if (!(await this.cartCounter.isExisting())) {
            return 0;
        }

        return Number(
            (await this.cartCounter.getText()).trim()
        );
    }

    async waitForCartCount(expectedCount) {
        await browser.waitUntil(
            async () =>
                (await this.getCartCount()) === expectedCount,
            {
                timeout: 15000,
                timeoutMsg:
                    `Cart counter did not become ${expectedCount}`
            }
        );
    }
}
