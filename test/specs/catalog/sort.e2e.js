import { assert, expect as chaiExpect } from 'chai';

import { getScenarioExamples } from '../../utils/feature-data.js';
import { getComparator } from '../../utils/comparators.js';
import ProductsPage from '../../pageobjects/products.page.js';

const allCases = getScenarioExamples('Sort products');

const testCases = allCases.filter(({ expectedOrder }) =>
    expectedOrder.includes('name') ||
    expectedOrder.includes('price')
);

const co2TestCases = allCases.filter(({ expectedOrder }) =>
    expectedOrder.includes('CO₂ rating')
);

describe('Sort products @regression', () => {

    for (const { sortOption, expectedOrder } of testCases) {

        it(`should sort products by ${sortOption}`, async () => {

            // Given
            await ProductsPage.open();

            // When (also checks the option is shown as selected)
            await ProductsPage.selectSortOption(sortOption);

            // Then
            const actualProducts = await ProductsPage.getVisibleProductData();

            assert.isAbove(actualProducts.length, 1);

            const expectedProducts = [...actualProducts].sort(
                getComparator(expectedOrder)
            );

            chaiExpect(actualProducts).to.deep.equal(expectedProducts);
        });

    }

});

describe('Sort products by CO₂ rating @regression', () => {

    for (const { sortOption, expectedOrder } of co2TestCases) {

        it(`should sort products by ${sortOption}`, async () => {

            // Given
            await ProductsPage.open();

            // When (also checks the option is shown as selected)
            await ProductsPage.selectSortOption(sortOption);

            // Then
            const ratings = await ProductsPage.getSortedCo2Ratings();

            assert.isAtLeast(ratings.length, 2);

            assert.isTrue(
                await ProductsPage.areCo2RatingsSorted(expectedOrder),
                `Products are not sorted ${expectedOrder}: ${ratings.join(', ')}`
            );
        });

    }

});
