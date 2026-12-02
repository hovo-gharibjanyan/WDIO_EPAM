import { assert, expect as chaiExpect, should } from 'chai';

import { getScenarioExamples } from '../../utils/feature-data.js';

import { parsePrice } from '../../utils/price.js';

import ProductsPage from '../../pageobjects/products.page.js';
import ProductDetailsPage from '../../pageobjects/product-details.page.js';

should();

const testCases = getScenarioExamples('View product details');

describe('View product details @smoke @regression', () => {

  for (const { product, price, category, brand } of testCases) {

    it(`should display correct details for ${product}`, async () => {

      await ProductsPage.open();

      await ProductsPage.openProductByName(product);

      const actualName = await ProductDetailsPage.getName();
      const actualPrice = await ProductDetailsPage.getPrice();
      const actualCategory = await ProductDetailsPage.getCategory();
      const actualBrand = await ProductDetailsPage.getBrand();

      // Assert interface
      assert.strictEqual(actualCategory, category);

      // Expect interface
      chaiExpect(actualPrice).to.equal(parsePrice(price));

      // Should interface
      actualName.should.equal(product);
      actualBrand.should.equal(brand);
    });

  }

  it('should open product details by ID', async () => {

    const { product } = testCases[0];

    // Given the product ID of a product opened from the catalog
    await ProductsPage.open();
    await ProductsPage.openProductByName(product);

    const productId = await ProductDetailsPage.getProductId();

    // When the same product is opened directly by ID
    await ProductDetailsPage.openById(productId);

    // Then the correct product is displayed
    chaiExpect(await ProductDetailsPage.getName()).to.equal(product);
  });

});
