import { assert, should } from 'chai';
import { getScenarioExamples } from '../../utils/feature-data.js';

import ProductsPage from '../../pageobjects/products.page.js';
import ProductDetailsPage from '../../pageobjects/product-details.page.js';

should();

const testCases = getScenarioExamples(
  'Filter products by category'
);

describe('Filter products by category @regression', () => {

  for (const { category } of testCases) {

    it(`should show only ${category} products`, async () => {

      // Given
      await ProductsPage.open();

      // When (selectCategory also checks the checkbox is selected)
      await ProductsPage.selectCategory(category);

      // Then
      const productUrls = await ProductsPage.getVisibleProductUrls();

      assert.isAbove(
        productUrls.length,
        0,
        `No products displayed for ${category}`
      );

      for (const url of productUrls) {
        await ProductDetailsPage.open(url);

        const actualCategory = await ProductDetailsPage.getCategory();

        actualCategory.should.equal(category);
      }
    });

  }

});
