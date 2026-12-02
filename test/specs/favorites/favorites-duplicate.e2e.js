import { assert, expect as chaiExpect } from 'chai';

import { getScenarioExamples } from '../../utils/feature-data.js';
import { getUserByAlias } from '../../utils/test-users.js';
import { removeFavorite } from '../../utils/favorites-api.js';

import LoginPage from '../../pageobjects/login.page.js';
import AccountPage from '../../pageobjects/account.page.js';
import ProductsPage from '../../pageobjects/products.page.js';
import ProductDetailsPage from '../../pageobjects/product-details.page.js';
import FavoritesPage from '../../pageobjects/favorites.page.js';

const testCases = getScenarioExamples(
    'Add a product that is already in favorites'
);

const expectedError = 'Product already in your favorites list.';

describe('Add a product that is already in favorites @regression', () => {

    // Background: the user is signed in
    beforeEach(async () => {
        await LoginPage.loginAs(getUserByAlias('standard_user'));
        await AccountPage.waitForLoginResult();
    });

    for (const { product } of testCases) {

        describe(product, () => {

            // Given the user is viewing the product details
            // And the product is already in the user's favorites
            // (the first add either adds it or says it already exists)
            beforeEach(async () => {
                await ProductsPage.open();
                await ProductsPage.openProductByName(product);

                await ProductDetailsPage.addToFavorites();
                await ProductDetailsPage.waitForFavoriteResult();
            });

            // Leave the account without the product added by this test
            afterEach(async () => {
                await removeFavorite(getUserByAlias('standard_user'), product);
            });

            it(`should prevent duplicate favorite: ${product}`, async () => {

                // When the user adds the same product again
                await ProductDetailsPage.addToFavorites();

                // Then the duplicate is rejected with a message
                chaiExpect(
                    await ProductDetailsPage.getFavoriteErrorMessage()
                ).to.equal(expectedError);

                // And the product is not duplicated in favorites
                await FavoritesPage.open();
                await FavoritesPage.waitForProduct(product);

                assert.strictEqual(
                    await FavoritesPage.getProductCount(product),
                    1
                );
            });
        });
    }
});
