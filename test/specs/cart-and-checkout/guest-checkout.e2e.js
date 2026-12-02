import { assert } from 'chai';

import checkoutData from '../../data/checkout.json' with { type: 'json' };
import { createGuest } from '../../utils/guest.js';

import ProductsPage from '../../pageobjects/products.page.js';
import ProductDetailsPage from '../../pageobjects/product-details.page.js';
import CartPage from '../../pageobjects/cart.page.js';
import CheckoutPage from '../../pageobjects/checkout.page.js';

describe('Complete checkout as a guest @regression', () => {

  // Background: the user is not signed in
  // and the basket contains an available product
  beforeEach(async () => {
    await ProductsPage.open();
    await ProductsPage.openProductByName(checkoutData.product);

    await ProductDetailsPage.addToCart();
    await CartPage.header.waitForCartCount(1);
  });

  it('should complete checkout with Cash on Delivery', async () => {

    // Given the user is on the basket page
    await CartPage.open();

    // When
    await CartPage.proceedToCheckout();
    await CheckoutPage.continueAsGuest(createGuest(checkoutData.guest));
    await CheckoutPage.fillBillingAddress(checkoutData.billingAddress);

    const invoiceNumber =
      await CheckoutPage.pay(checkoutData.paymentMethod);

    // Then the order should be created successfully
    assert.match(
      invoiceNumber,
      new RegExp(checkoutData.invoiceNumberPattern),
      'Invoice number has an unexpected format'
    );

    // And an order confirmation should be displayed
    await expect(CheckoutPage.orderConfirmation).toBeDisplayed();
    await expect(CheckoutPage.orderConfirmation)
      .toHaveText(expect.stringContaining(invoiceNumber));
  });

});
