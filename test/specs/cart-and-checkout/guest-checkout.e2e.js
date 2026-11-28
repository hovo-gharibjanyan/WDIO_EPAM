import { assert } from 'chai';

import {
  checkoutProduct,
  createGuest,
  billingAddress,
  paymentMethod,
  invoiceNumberPattern
} from '../../data/checkout.js';

import ProductsPage from '../../pageobjects/products.page.js';
import ProductDetailsPage from '../../pageobjects/product-details.page.js';
import CartPage from '../../pageobjects/cart.page.js';
import CheckoutPage from '../../pageobjects/checkout.page.js';

describe('Complete checkout as a guest', () => {

  // Background: the user is not signed in
  // and the basket contains an available product
  beforeEach(async () => {
    await ProductsPage.open();
    await ProductsPage.openProductByName(checkoutProduct);

    await ProductDetailsPage.addToCart();
    await CartPage.header.waitForCartCount(1);
  });

  it('should complete checkout with Cash on Delivery', async () => {

    // Given the user is on the basket page
    await CartPage.open();

    // When
    await CartPage.proceedToCheckout();
    await CheckoutPage.continueAsGuest(createGuest());
    await CheckoutPage.fillBillingAddress(billingAddress);

    const invoiceNumber = await CheckoutPage.pay(paymentMethod);

    // Then the order should be created successfully
    assert.match(
      invoiceNumber,
      invoiceNumberPattern,
      'Invoice number has an unexpected format'
    );

    // And an order confirmation should be displayed
    await expect(CheckoutPage.orderConfirmation).toBeDisplayed();
    await expect(CheckoutPage.orderConfirmation)
      .toHaveText(expect.stringContaining(invoiceNumber));
  });

});
