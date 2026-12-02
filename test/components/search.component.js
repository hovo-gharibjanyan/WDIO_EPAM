import BaseComponent from './base.component.js';
import { STATE, getStateContainer } from '../utils/catalog-states.js';

export default class SearchComponent extends BaseComponent {

    // =========================
    // LOCATORS
    // =========================

    get searchInput() {
        return $('[data-test="search-query"]');
    }

    get searchButton() {
        return $('[data-test="search-submit"]');
    }

    get searchCompleted() {
        return getStateContainer(STATE.SEARCH);
    }

    get searchTermLabel() {
        return $('[data-test="search-term"]');
    }

    // =========================
    // ACTIONS
    // =========================

    async searchFor(searchTerm) {
        await this.searchInput.waitForDisplayed();
        await this.searchInput.setValue(searchTerm);
        await this.searchButton.click();

        await this.searchCompleted.waitForDisplayed({
            timeout: 15000,
            timeoutMsg: `Search did not complete for "${searchTerm}"`
        });

        // Make sure the results belong to THIS search term,
        // not to a previous one.
        await browser.waitUntil(
            async () =>
                (await this.searchTermLabel.isExisting()) &&
                (await this.getTrimmedText(this.searchTermLabel)) === searchTerm,
            {
                timeout: 15000,
                timeoutMsg: `Search label did not change to "${searchTerm}"`
            }
        );
    }

    // =========================
    // DATA
    // =========================

    async getVisibleProductNames() {
        const cards = await this.getCards(this.searchCompleted);
        const names = [];

        for (const card of cards) {
            names.push(await this.getCardName(card));
        }

        return names;
    }
}
