import { assert, expect as chaiExpect } from 'chai';

import { getScenarioExamples } from '../../utils/feature-data.js';

import { watchPostResponses } from '../../utils/network.js';

import ProductsPage from '../../pageobjects/products.page.js';
import ProductDetailsPage from '../../pageobjects/product-details.page.js';

const testCases = getScenarioExamples(
  'Try to add a product to favorites without signing in'
);

const expectedMessage =
  'Unauthorized, can not add product to your favorite list.';

describe('Try to add a product to favorites without signing in @regression', () => {

  let favoritesResponses;

  afterEach(() => {
    favoritesResponses?.stop();
  });

  for (const { product } of testCases) {

    it(`should reject adding ${product} to favorites`, async () => {

      // Given the user is not signed in
      await ProductsPage.open();
      await expect(ProductsPage.header.signInLink).toBeDisplayed();

      // And the current product is "<product>"
      await ProductsPage.openProductByName(product);

      favoritesResponses = await watchPostResponses(
        'https://api.practicesoftwaretesting.com/favorites'
      );

      // When
      await ProductDetailsPage.addToFavorites();

      // Then the unauthorized message is displayed
      chaiExpect(
        await ProductDetailsPage.getFavoriteErrorMessage()
      ).to.equal(expectedMessage);

      // And the product is not added to favorites:
      // the server refused to save it
      await browser.waitUntil(
        () => favoritesResponses.statuses.length > 0,
        { timeoutMsg: 'No favorites request was sent' }
      );

      assert.deepEqual(favoritesResponses.statuses, [401]);
    });

  }

});
