import { assert, expect as chaiExpect } from 'chai';

import { getScenarioExamples } from '../../utils/feature-data.js';

import ProductsPage from '../../pageobjects/products.page.js';
import ProductDetailsPage from '../../pageobjects/product-details.page.js';

const testCases = getScenarioExamples(
  'Try to add a product to favorites without signing in'
);

const expectedMessage =
  'Unauthorized, can not add product to your favorite list.';

describe('Try to add a product to favorites without signing in', () => {

  for (const { product } of testCases) {

    it(`should reject adding ${product} to favorites`, async () => {

      // Given the user is not signed in
      await ProductsPage.open();
      await expect(ProductsPage.header.signInLink).toBeDisplayed();

      // And the current product is "<product>"
      await ProductsPage.openProductByName(product);

      // When
      await ProductDetailsPage.addToFavorites();

      // Then the unauthorized message is displayed
      chaiExpect(
        await ProductDetailsPage.getFavoriteErrorMessage()
      ).to.equal(expectedMessage);

      // And the product is not added to favorites
      assert.isFalse(
        await ProductDetailsPage.favoriteSuccessToast.isExisting(),
        'Success notification should not appear'
      );
    });

  }

});
