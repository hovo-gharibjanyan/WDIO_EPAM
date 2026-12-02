import BaseComponent from './base.component.js';
import { STATE, getStateContainer } from '../utils/catalog-states.js';
import { xpathLiteral } from '../utils/xpath.js';

export default class CategoryFilterComponent extends BaseComponent {

    // =========================
    // LOCATORS
    // =========================

    get filterCompleted() {
        return getStateContainer(STATE.FILTER);
    }

    // =========================
    // CATEGORY FILTER
    // =========================

    async getCategoryCheckbox(categoryName) {
        const checkbox = await $(
            "//*[@id='filters']" +
            "//*[contains(concat(' ', normalize-space(@class), ' '), ' checkbox ')]" +
            `/label[normalize-space()=${xpathLiteral(categoryName)}]` +
            "//input[@name='category_id']"
        );

        await checkbox.waitForExist({
            timeout: 10000,
            timeoutMsg: `Category not found: ${categoryName}`
        });

        return checkbox;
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
