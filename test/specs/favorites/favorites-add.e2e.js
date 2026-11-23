import { expect as chaiExpect } from 'chai';

import { getScenarioExamples } from '../../utils/feature-data.js';
import { getUserByAlias } from '../../utils/test-users.js';

import LoginPage from '../../pageobjects/login.page.js';
import AccountPage from '../../pageobjects/account.page.js';
import ProductsPage from '../../pageobjects/products.page.js';
import ProductDetailsPage from '../../pageobjects/product-details.page.js';
import FavoritesPage from '../../pageobjects/favorites.page.js';

const testCases = getScenarioExamples(
    'Add a new product to favorites'
);

describe('Add a new product to favorites', () => {

    beforeEach(async () => {
        await browser.reloadSession();
    });

    for (const { product } of testCases) {

        it(`should add ${product} to favorites`, async () => {

            const user = getUserByAlias('standard_user');

            await LoginPage.loginAs(user);
            await AccountPage.waitForLoginResult();

            await ProductsPage.open();
            await ProductsPage.openProductByName(product);

            await ProductDetailsPage.addToFavorites();

            const successToast =
                ProductDetailsPage.favoriteSuccessToast;

            const errorToast =
                ProductDetailsPage.favoriteErrorToast;

            // Determine whether the product was added
            // or already exists in favorites.
            await browser.waitUntil(
                async () =>
                    await successToast.isDisplayed() ||
                    await errorToast.isDisplayed(),
                {
                    timeout: 10000,
                    timeoutMsg: 'No favorites notification appeared'
                }
            );

            // Prepare the correct initial state if needed.
            if (await errorToast.isDisplayed()) {

                const errorMessage =
                    await ProductDetailsPage.getFavoriteErrorMessage();

                chaiExpect(errorMessage).to.equal(
                    'Product already in your favorites list.'
                );

                await FavoritesPage.open();

                await FavoritesPage.waitForProduct(product);

                await FavoritesPage.removeProductIfPresent(product);

                await ProductsPage.open();
                await ProductsPage.openProductByName(product);

                await ProductDetailsPage.addToFavorites();
            }

            // Verify successful addition.
            await successToast.waitForDisplayed({
                timeout: 10000
            });

            const message = (
                await successToast.getText()
            ).trim();

            chaiExpect(message).to.equal(
                'Product added to your favorites list.'
            );

            await FavoritesPage.open();
            await FavoritesPage.waitForProduct(product);

        });
    }
});
