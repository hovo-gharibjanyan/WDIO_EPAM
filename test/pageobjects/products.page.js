import BasePage from './base.page.js';
import SearchComponent from '../components/search.component.js';
import SortComponent from '../components/sort.component.js';
import CategoryFilterComponent from '../components/category-filter.component.js';
import { PRODUCT_CARD, PRODUCT_NAME } from '../components/base.component.js';
import { STATE, getStateContainer } from '../utils/catalog-states.js';

class ProductsPage extends BasePage {

    constructor() {
        super('/');

        this.sort = new SortComponent();
        this.search = new SearchComponent();
        this.categoryFilter = new CategoryFilterComponent();
    }

    // =========================
    // LOCATORS
    // =========================

    get productCards() {
        return $$(PRODUCT_CARD);
    }

    get productNames() {
        return $$(PRODUCT_NAME);
    }

    // =========================
    // PAGE STATE
    // =========================

    async waitForProducts() {
        await browser.waitUntil(
            async () => (await this.productNames).length > 0,
            {
                timeout: 15000,
                timeoutMsg: 'Products did not load'
            }
        );
    }

    /**
     * The page counts as displayed when the product grid
     * shows at least one product card.
     */
    async isDisplayed() {
        try {
            await browser.waitUntil(
                async () => (await this.productCards).length > 0,
                { timeout: 15000 }
            );

            return true;
        } catch {
            return false;
        }
    }

    // =========================
    // OPEN PRODUCT
    // =========================

    async openProductByName(productName) {
        await this.waitForProducts();

        for (const element of await this.productNames) {
            if ((await this.getTrimmedText(element)) === productName) {
                await element.click();
                return;
            }
        }

        throw new Error(`Product not found: ${productName}`);
    }

    // =========================
    // SEARCH
    // =========================

    async searchFor(searchTerm) {
        return await this.search.searchFor(searchTerm);
    }

    async getVisibleProductNames() {
        return await this.search.getVisibleProductNames();
    }

    // =========================
    // SORT
    // =========================

    async selectSortOption(sortOption) {
        return await this.sort.selectSortOption(sortOption);
    }

    async getVisibleProductData() {
        return await this.sort.getVisibleProductData();
    }

    async getSortedCo2Ratings() {
        return await this.sort.getSortedCo2Ratings();
    }

    async areCo2RatingsSorted(expectedOrder) {
        return await this.sort.areCo2RatingsSorted(expectedOrder);
    }

    // =========================
    // CATEGORY FILTER
    // =========================

    async selectCategory(categoryName) {
        return await this.categoryFilter.selectCategory(categoryName);
    }

    // =========================
    // PRODUCT LINKS
    // =========================

    /**
     * Absolute links of the product cards in the given grid state.
     *
     * @param {string} state one of STATE (default: STATE.FILTER)
     */
    async getVisibleProductUrls(state = STATE.FILTER) {
        const cards = await getStateContainer(state).$$(PRODUCT_CARD);
        const currentUrl = await browser.getUrl();
        const urls = [];

        for (const card of cards) {
            const href = await card.getAttribute('href');

            if (!href) {
                throw new Error('Product link has no href');
            }

            urls.push(new URL(href, currentUrl).toString());
        }

        return urls;
    }
}

export default new ProductsPage();
