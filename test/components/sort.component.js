import BaseComponent from './base.component.js';
import { STATE, getStateContainer } from '../utils/catalog-states.js';

// Visible option text (used in the feature files) -> stable option value.
// Selecting by value does not break when the label text changes.
const SORT_OPTIONS = {
    'Name (A - Z)': 'name,asc',
    'Name (Z - A)': 'name,desc',
    'Price (High - Low)': 'price,desc',
    'Price (Low - High)': 'price,asc',
    'CO₂ Rating (A - E)': 'co2_rating,asc',
    'CO₂ Rating (E - A)': 'co2_rating,desc'
};

export default class SortComponent extends BaseComponent {

    // =========================
    // LOCATORS
    // =========================

    get sortSelect() {
        return $('[data-test="sort"]');
    }

    get sortingCompleted() {
        return getStateContainer(STATE.SORT);
    }

    // =========================
    // SORT ACTIONS
    // =========================

    async selectSortOption(sortOption) {
        const value = SORT_OPTIONS[sortOption];

        if (!value) {
            throw new Error(`Unknown sort option: ${sortOption}`);
        }

        await this.sortSelect.waitForDisplayed();
        await this.sortSelect.selectByAttribute('value', value);

        await this.sortingCompleted.waitForDisplayed({
            timeout: 15000,
            timeoutMsg: `Sorting did not finish: ${sortOption}`
        });

        // Step check: the dropdown must show the chosen option.
        const selectedText = await this.getSelectedSortText();

        if (selectedText !== sortOption) {
            throw new Error(
                `Expected sort option "${sortOption}" ` +
                `but "${selectedText}" is selected`
            );
        }
    }

    async getSelectedSortText() {
        return await this.getTrimmedText(
            this.sortSelect.$('option:checked')
        );
    }

    // =========================
    // PRODUCT DATA
    // =========================

    async getVisibleProductData() {
        const cards = await this.getCards(this.sortingCompleted);
        const products = [];

        for (const card of cards) {
            const name = await this.getCardName(card);

            const priceText = await card
                .$('[data-test="product-price"]')
                .getText();

            // Keep digits and the decimal point only: "$1,299.00" -> 1299.00
            const price = Number(priceText.replace(/[^0-9.]/g, ''));

            if (!Number.isFinite(price)) {
                throw new Error(`Invalid price for "${name}"`);
            }

            products.push({ name, price });
        }

        return products;
    }

    // =========================
    // CO2 RATINGS
    // =========================

    /**
     * CO₂ ratings (A–E) of the visible products, in display order.
     * Products without a rating are skipped.
     *
     * @returns {Promise<string[]>}
     */
    async getSortedCo2Ratings() {
        const cards = await this.getCards(this.sortingCompleted);
        const ratings = [];

        for (const card of cards) {
            const ratingElement = await card.$(
                '[data-test="co2-rating-badge"] .co2-letter.active'
            );

            if (await ratingElement.isExisting()) {
                ratings.push(await this.getTrimmedText(ratingElement));
            }
        }

        return ratings;
    }

    /**
     * @param {'ascending CO₂ rating' | 'descending CO₂ rating'} expectedOrder
     * @returns {Promise<boolean>}
     */
    async areCo2RatingsSorted(expectedOrder) {
        const ratings = await this.getSortedCo2Ratings();

        const direction =
            expectedOrder === 'ascending CO₂ rating' ? 1 : -1;

        const expected = [...ratings].sort(
            (a, b) => direction * a.localeCompare(b)
        );

        return ratings.every(
            (rating, index) => rating === expected[index]
        );
    }
}
