import BaseComponent from './base.component.js';
import { STATE, getStateContainer } from '../utils/catalog-states.js';

export default class CategoryFilterComponent extends BaseComponent {

    // =========================
    // LOCATORS
    // =========================

    get filterCompleted() {
        return getStateContainer(STATE.FILTER);
    }

    get categoryInputs() {
        return $$('#filters input[name="category_id"]');
    }

    get categoryLabels() {
        return $$('#filters .checkbox > label');
    }

    // =========================
    // CATEGORY FILTER
    // =========================

    async getCategoryCheckbox(categoryName) {
        await browser.waitUntil(
            async () => (await this.categoryInputs).length > 0,
            {
                timeout: 10000,
                timeoutMsg: 'Categories did not load'
            }
        );

        for (const label of await this.categoryLabels) {
            if ((await this.getTrimmedText(label)) === categoryName) {
                return await label.$('input[name="category_id"]');
            }
        }

        throw new Error(`Category not found: ${categoryName}`);
    }

    async selectCategory(categoryName) {
        const checkbox = await this.getCategoryCheckbox(categoryName);

        await checkbox.click();

        await this.filterCompleted.waitForDisplayed({
            timeout: 15000,
            timeoutMsg: `Filtering failed for ${categoryName}`
        });

        // Step check: the checkbox must end up selected.
        await browser.waitUntil(
            async () => await checkbox.isSelected(),
            {
                timeout: 5000,
                timeoutMsg: `Category checkbox is not selected: ${categoryName}`
            }
        );
    }
}
