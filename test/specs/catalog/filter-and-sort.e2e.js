import { assert, expect as chaiExpect, should } from 'chai';

import { getScenarioExamples } from '../../utils/feature-data.js';
import { getComparator } from '../../utils/comparators.js';
import { STATE } from '../../utils/catalog-states.js';

import ProductsPage from '../../pageobjects/products.page.js';
import ProductDetailsPage from '../../pageobjects/product-details.page.js';

should();

const testCases = getScenarioExamples(
  'Filter and sort products'
);

describe('Filter and sort products @regression', () => {

  for (const {
    category,
    sortOption,
    expectedOrder
  } of testCases) {

    it(`should filter ${category} and sort by ${sortOption}`, async () => {

      // Given
      await ProductsPage.open();

      // When (both methods check that their option is selected)
      await ProductsPage.selectCategory(category);
      await ProductsPage.selectSortOption(sortOption);

      // Then the filtered products are in the expected order
      const actualProducts =
        await ProductsPage.getVisibleProductData();

      assert.isAbove(
        actualProducts.length,
        1,
        'At least two products are needed to verify sorting'
      );

      const expectedProducts = [...actualProducts].sort(
        getComparator(expectedOrder)
      );

      chaiExpect(actualProducts).to.deep.equal(expectedProducts);

      // And only products from the category are displayed
      const productUrls =
        await ProductsPage.getVisibleProductUrls(STATE.SORT);

      assert.strictEqual(
        productUrls.length,
        actualProducts.length
      );

      for (const url of productUrls) {
        await ProductDetailsPage.open(url);

        const actualCategory =
          await ProductDetailsPage.getCategory();

        actualCategory.should.equal(category);
      }
    });

  }

});
