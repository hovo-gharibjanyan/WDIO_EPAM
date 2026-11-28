import { getScenarioExamples } from '../../utils/feature-data.js';

import ProductsPage from '../../pageobjects/products.page.js';
import ProductDetailsPage from '../../pageobjects/product-details.page.js';
import CartPage from '../../pageobjects/cart.page.js';

const testCases = getScenarioExamples(
    'Add a product to the basket'
);

describe('Add a product to the basket', () => {

    for (const {
        initialCount,
        product,
        expectedCount
    } of testCases) {

        it(`should add ${product}: ${initialCount} → ${expectedCount}`, async () => {

            // Given the basket contains <initialCount> products
            await CartPage.seedCart(Number(initialCount));

            // And the current product is "<product>"
            await ProductsPage.open();
            await ProductsPage.openProductByName(product);

            // When the user adds the product to the basket
            await ProductDetailsPage.addToCart();

            // Then the basket counter should display "<expectedCount>"
            await CartPage.header.waitForCartCount(Number(expectedCount));
        });

    }

});
