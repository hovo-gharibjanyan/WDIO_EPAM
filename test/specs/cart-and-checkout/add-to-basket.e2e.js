import { expect as chaiExpect } from 'chai';

import { getScenarioExamples } from '../../utils/feature-data.js';
import { seedCart } from '../../utils/cart-api.js';
import cartData from '../../data/cart.json' with { type: 'json' };

import ProductsPage from '../../pageobjects/products.page.js';
import ProductDetailsPage from '../../pageobjects/product-details.page.js';
import CartPage from '../../pageobjects/cart.page.js';

const testCases = getScenarioExamples(
    'Add a product to the basket'
);

const byName = (a, b) => a.name.localeCompare(b.name);

describe('Add a product to the basket @regression', () => {

    for (const {
        initialCount,
        product,
        expectedCount
    } of testCases) {

        const seedProducts =
            cartData.seedProducts.slice(0, Number(initialCount));

        describe(`${product}: ${initialCount} → ${expectedCount}`, () => {

            // Given the basket contains <initialCount> products
            // And the current product is "<product>"
            beforeEach(async () => {
                await seedCart(seedProducts);

                await ProductsPage.open();
                await ProductsPage.openProductByName(product);
            });

            it(`should add ${product} to the basket`, async () => {

                // When the user adds the product to the basket
                await ProductDetailsPage.addToCart();

                // Then the basket counter should display "<expectedCount>"
                // (the badge does not exist until the first product is added)
                await expect(CartPage.header.cartCounter).toBeDisplayed();
                await expect(CartPage.header.cartCounter)
                    .toHaveText(expectedCount);

                // And the basket should contain <expectedCount> products
                await CartPage.open();

                const expectedLines = [...seedProducts, product]
                    .map(name => ({ name, quantity: 1 }));

                chaiExpect((await CartPage.getLines()).sort(byName))
                    .to.have.lengthOf(Number(expectedCount))
                    .and.deep.equal(expectedLines.sort(byName));
            });
        });
    }
});
