// Test data for test/specs/cart-and-checkout/guest-checkout.e2e.js

export const checkoutProduct = 'Combination Pliers';

// A unique e-mail per run, so every order can be told apart in the backend.
export function createGuest() {
    return {
        email: `qa+${Date.now()}@example.com`,
        firstName: 'Test',
        lastName: 'Customer'
    };
}

export const billingAddress = {
    country: 'US',
    postalCode: '10001',
    houseNumber: '10'
};

export const paymentMethod = 'cashOnDelivery';

export const invoiceNumberPattern = /^INV-\d+$/;
