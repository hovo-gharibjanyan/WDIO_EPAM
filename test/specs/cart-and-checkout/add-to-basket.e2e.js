import { assert } from 'chai';

import { getScenarioExamples } from '../../utils/feature-data.js';

import ProductsPage from '../../pageobjects/products.page.js';
import ProductDetailsPage from '../../pageobjects/product-details.page.js';
import CartPage from '../../pageobjects/cart.page.js';

const testCases = getScenarioExamples(
    'Add a product to the basket'
);


async function waitForCartCountWithDiagnostics(expectedCount) {
    try {
        await CartPage.header.waitForCartCount(expectedCount);
    } catch (error) {
        const actualCount = await CartPage.header.getCartCount();

        const details = await browser.execute(() => ({
            url: window.location.href,

            product: document.querySelector(
                '[data-test="product-name"]'
            )?.textContent?.trim() ?? null,

            quantity: document.querySelector(
                '[data-test="quantity"]'
            )?.value ?? null,

            addButtonDisabled: document.querySelector(
                '[data-test="add-to-cart"]'
            )?.disabled ?? null,

            notifications: [...document.querySelectorAll(
                '.toast, [role="alert"]'
            )].map(el => el.textContent.trim()).filter(Boolean)
        }));

        console.error('CART DIAGNOSTICS:', JSON.stringify({
            expectedCount,
            actualCount,
            ...details
        }, null, 2));

        throw error;
    }
}


describe('Add a product to the basket', () => {

    beforeEach(async () => {
        await browser.reloadSession();
    });

    for (const {
        initialCount,
        product,
        expectedCount
    } of testCases) {

        it(`should add ${product}: ${initialCount} → ${expectedCount}`, async () => {

            const initial = Number(initialCount);
            const expected = Number(expectedCount);


            await ProductsPage.open();

            assert.strictEqual(
                await CartPage.header.getCartCount(),
                0
            );

            if (initial > 0) {

                const seedProduct = testCases.find(
                    item => item.product !== product
                )?.product;


                await ProductsPage.openProductByName(seedProduct);

                await ProductDetailsPage.setQuantity(initial);
                await ProductDetailsPage.addToCart();

                await waitForCartCountWithDiagnostics(initial);

                await ProductsPage.open();
            }


            // Open the product from this Examples row
            await ProductsPage.openProductByName(product);


            // Perform the When action
            await ProductDetailsPage.addToCart();

            // Check the counter from the Then condition
            await waitForCartCountWithDiagnostics(expected);


        });

    }

});
