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
    'Add a new product to favorites'
);

const expectedMessage = 'Product added to your favorites list.';

describe('Add a new product to favorites @regression', () => {

    // Background: the user is signed in
    beforeEach(async () => {
        await LoginPage.loginAs(getUserByAlias('standard_user'));
        await AccountPage.waitForLoginResult();
    });

    for (const { product } of testCases) {

        describe(product, () => {

            beforeEach(async () => {
                // Given the product is not in the user's favorites:
                // make sure it is there, then remove it
                await ProductsPage.open();
                await ProductsPage.openProductByName(product);
                await ProductDetailsPage.addToFavorites();
                await ProductDetailsPage.waitForFavoriteResult();

                await FavoritesPage.openAndRemoveProductIfPresent(product);

                // And the user is viewing the product details
                await ProductsPage.open();
                await ProductsPage.openProductByName(product);
            });

            // Leave the account without the product added by this test
            afterEach(async () => {
                await removeFavorite(getUserByAlias('standard_user'), product);
            });

            it(`should add ${product} to favorites`, async () => {

                // When
                await ProductDetailsPage.addToFavorites();

                // Then the success message is displayed
                chaiExpect(
                    await ProductDetailsPage.getFavoriteSuccessMessage()
                ).to.equal(expectedMessage);

                // And the product is added to the user's favorites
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
