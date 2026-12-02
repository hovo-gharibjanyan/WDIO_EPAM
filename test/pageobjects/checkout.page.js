import BasePage from './base.page.js';

const PAYMENT_METHODS = {
    cashOnDelivery: 'cash-on-delivery'
};

class CheckoutPage extends BasePage {

    constructor() {
        // The cart and the checkout steps share the same URL.
        super('/checkout');
    }

    // =========================
    // GUEST LOCATORS
    // =========================

    get guestTab() {
        return $('a[href="#guest-tab"]');
    }

    get guestEmail() {
        return $('[data-test="guest-email"]');
    }

    get guestFirstName() {
        return $('[data-test="guest-first-name"]');
    }

    get guestLastName() {
        return $('[data-test="guest-last-name"]');
    }

    get guestSubmit() {
        return $('[data-test="guest-submit"]');
    }

    get proceedGuest() {
        return $('[data-test="proceed-2-guest"]');
    }

    // =========================
    // BILLING ADDRESS LOCATORS
    // =========================

    get countryInput() {
        return $('[data-test="country"]');
    }

    get postalCodeInput() {
        return $('[data-test="postal_code"]');
    }

    get houseNumberInput() {
        return $('[data-test="house_number"]');
    }

    get streetInput() {
        return $('[data-test="street"]');
    }

    get cityInput() {
        return $('[data-test="city"]');
    }

    get stateInput() {
        return $('[data-test="state"]');
    }

    get postcodeLookupError() {
        return $('[data-test="postcode-lookup-error"]');
    }

    get postcodeLookupLoading() {
        return $('[data-test="postcode-lookup-loading"]');
    }

    get proceedAddress() {
        return $('[data-test="proceed-3"]');
    }

    // =========================
    // PAYMENT LOCATORS
    // =========================

    get paymentMethod() {
        return $('[data-test="payment-method"]');
    }

    get finishButton() {
        return $('[data-test="finish"]');
    }

    get paymentSuccessMessage() {
        return $('[data-test="payment-success-message"]');
    }

    get orderConfirmation() {
        return $('#order-confirmation');
    }

    get invoiceNumber() {
        return $('#order-confirmation span');
    }

    // =========================
    // GUEST CHECKOUT
    // =========================

    /**
     * @param {Object} guest
     * @param {string} guest.email
     * @param {string} guest.firstName
     * @param {string} guest.lastName
     */
    async continueAsGuest({ email, firstName, lastName }) {
        await this.guestTab.waitForClickable();
        await this.guestTab.click();

        await this.guestEmail.setValue(email);
        await this.guestFirstName.setValue(firstName);
        await this.guestLastName.setValue(lastName);

        await this.guestSubmit.waitForClickable();
        await this.guestSubmit.click();

        await this.proceedGuest.waitForClickable();
        await this.proceedGuest.click();
    }

    // =========================
    // BILLING ADDRESS
    // =========================

    /**
     * Enter address information for postcode lookup.
     *
     * @param {Object} address
     * @param {string} address.country
     * @param {string} address.postalCode
     * @param {string} address.houseNumber
     */
    async enterAddressLookupData(address) {
        await this.countryInput.waitForDisplayed();
        await this.countryInput.selectByAttribute('value', address.country);

        await this.postalCodeInput.setValue(address.postalCode);
        await this.houseNumberInput.setValue(address.houseNumber);
    }

    /**
     * Wait until address fields are automatically filled.
     */
    async waitForAddressAutofill() {
        await browser.waitUntil(
            async () => {
                if (await this.postcodeLookupError.isExisting()) {
                    throw new Error(
                        'Address lookup failed: ' +
                        await this.getTrimmedText(this.postcodeLookupError)
                    );
                }

                const loading = await this.postcodeLookupLoading.isExisting();
                const street = await this.streetInput.getValue();
                const city = await this.cityInput.getValue();
                const state = await this.stateInput.getValue();

                return (
                    !loading &&
                    street.trim() !== '' &&
                    city.trim() !== '' &&
                    state.trim() !== ''
                );
            },
            {
                timeout: 20000,
                timeoutMsg: 'Billing address was not filled automatically'
            }
        );
    }

    /**
     * Fill billing address and proceed to payment.
     *
     * @param {Object} address
     * @param {string} address.country
     * @param {string} address.postalCode
     * @param {string} address.houseNumber
     */
    async fillBillingAddress(address) {
        await this.enterAddressLookupData(address);
        await this.waitForAddressAutofill();

        await this.proceedAddress.waitForClickable();
        await this.proceedAddress.click();
    }

    // =========================
    // PAYMENT
    // =========================

    /**
     * @param {string} method key of PAYMENT_METHODS
     */
    async selectPaymentMethod(method) {
        const paymentValue = PAYMENT_METHODS[method];

        if (!paymentValue) {
            throw new Error(`Unsupported payment method: ${method}`);
        }

        await this.paymentMethod.waitForDisplayed();
        await this.paymentMethod.selectByAttribute('value', paymentValue);
    }

    /**
     * NOTE: the site uses the same "finish" button twice:
     * the 1st click (here) only validates the payment and shows a
     * success message; the 2nd click (placeOrder) creates the order.
     */
    async confirmPayment() {
        await this.finishButton.waitForClickable();
        await this.finishButton.click();

        await this.paymentSuccessMessage.waitForDisplayed({
            timeout: 15000,
            timeoutMsg: 'Payment validation failed'
        });
    }

    /**
     * Place the order and return the invoice number.
     *
     * @returns {Promise<string>}
     */
    async placeOrder() {
        await this.finishButton.waitForClickable();
        await this.finishButton.click();

        await this.invoiceNumber.waitForDisplayed({
            timeout: 20000,
            timeoutMsg: 'Order confirmation did not appear'
        });

        return await this.getTrimmedText(this.invoiceNumber);
    }

    /**
     * Complete payment and return the invoice number.
     *
     * @param {string} method key of PAYMENT_METHODS
     * @returns {Promise<string>}
     */
    async pay(method) {
        await this.selectPaymentMethod(method);
        await this.confirmPayment();

        return await this.placeOrder();
    }
}

export default new CheckoutPage();
