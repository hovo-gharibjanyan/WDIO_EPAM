import { expect as chaiExpect } from 'chai';

import ProductsPage from '../../pageobjects/products.page.js';

describe('Home page @smoke @regression', () => {

  beforeEach(async () => {
    await ProductsPage.open();
  });

  it('should display the product catalog', async () => {
    chaiExpect(await ProductsPage.isDisplayed()).to.equal(true);
  });

  it('should show the sign-in link to a guest', async () => {
    await expect(ProductsPage.header.signInLink).toBeDisplayed();
  });

});
