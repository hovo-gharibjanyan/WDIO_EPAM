import { assert, expect as chaiExpect } from 'chai';

import testCases from '../../data/search.json' with { type: 'json' };
import ProductsPage from '../../pageobjects/products.page.js';

describe('Search for products by keyword @regression', () => {

  for (const { searchTerm } of testCases) {

    it(`should find products matching "${searchTerm}"`, async () => {

      await ProductsPage.open();

      await ProductsPage.searchFor(searchTerm);

      const productNames = await ProductsPage.getVisibleProductNames();

      assert.isAbove(
        productNames.length,
        0,
        `No products found for "${searchTerm}"`
      );

      for (const name of productNames) {
        chaiExpect(name.toLowerCase()).to.include(
          searchTerm.toLowerCase()
        );
      }
    });

  }

});
