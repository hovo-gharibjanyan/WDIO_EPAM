import { expect as chaiExpect } from 'chai';

import { getScenarioExamples } from '../../utils/feature-data.js';
import { getUserByAlias } from '../../utils/test-users.js';

import LoginPage from '../../pageobjects/login.page.js';
import AccountPage from '../../pageobjects/account.page.js';
import ProductsPage from '../../pageobjects/products.page.js';
import ProductDetailsPage from '../../pageobjects/product-details.page.js';

const testCases = getScenarioExamples(
    'Add a product that is already in favorites'
);

const expectedError =
    'Product already in your favorites list.';

describe('Add a product that is already in favorites', () => {

    beforeEach(async () => {
        await browser.reloadSession();
    });

    for (const { product } of testCases) {

        it(`should prevent duplicate favorite: ${product}`, async () => {

            const user = getUserByAlias('standard_user');

            await LoginPage.loginAs(user);
            await AccountPage.waitForLoginResult();

            // Arrange: ensure the product is in favorites
            await ProductsPage.open();
            await ProductsPage.openProductByName(product);

            await ProductDetailsPage.addToFavorites();

            // The first attempt may add the product
            // or report that it already exists.
            await browser.waitUntil(
                async () =>
                    await ProductDetailsPage.favoriteSuccessToast.isDisplayed()
                    || await ProductDetailsPage.favoriteErrorToast.isDisplayed(),
                {
                    timeout: 10000,
                    timeoutMsg: 'No favorites notification appeared'
                }
            );

            if (await ProductDetailsPage.favoriteErrorToast.isDisplayed()) {
                const message =
                    await ProductDetailsPage.getFavoriteErrorMessage();

                chaiExpect(message).to.equal(expectedError);
            }

            // Act: try adding the same product again
            await ProductsPage.open();
            await ProductsPage.openProductByName(product);

            await ProductDetailsPage.addToFavorites();

            // Assert: duplicate must be rejected
            const errorMessage =
                await ProductDetailsPage.getFavoriteErrorMessage();

            chaiExpect(errorMessage).to.equal(expectedError);

        });
    }
});
