
import { expect as chaiExpect } from 'chai';
import ProductsPage from '../../pageobjects/products.page.js';

describe('Products Page', () => {

  it('should open the products page', async () => {

    await ProductsPage.open();

    const isDisplayed = await ProductsPage.isDisplayed();


    chaiExpect(isDisplayed).to.equal(true);

  });

});
