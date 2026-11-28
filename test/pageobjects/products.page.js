import BasePage from './base.page.js';
import SearchComponent from '../components/search.component.js';
import SortComponent from '../components/sort.component.js';
import CategoryFilterComponent from '../components/category-filter.component.js';
import PaginationComponent from '../components/pagination.component.js';

class ProductsPage extends BasePage {

    constructor() {
        super('/');

        this.sort = new SortComponent();
        this.search = new SearchComponent();
        this.categoryFilter = new CategoryFilterComponent();
        this.pagination = new PaginationComponent(this.sort);
    }

    // =========================
    // LOCATORS
    // =========================

    get productCards() {
        return $$('a[data-test^="product-"]');
    }

    get productNames() {
        return $$('[data-test="product-name"]');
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

    async getSearchTerm() {
        return await this.search.getSearchTerm();
    }

    async getVisibleProductNames() {
        return await this.search.getVisibleProductNames();
    }

    // =========================
    // SORT
    // =========================

    async getSelectedSortValue() {
        return await this.sort.getSelectedSortValue();
    }

    async selectSortOption(sortOption) {
        return await this.sort.selectSortOption(sortOption);
    }

    async getSelectedSortText() {
        return await this.sort.getSelectedSortText();
    }

    async getVisibleProductData() {
        return await this.sort.getVisibleProductData();
    }

    async getVisibleCo2Ratings() {
        return await this.sort.getVisibleCo2Ratings();
    }

    async getSortedCo2Ratings() {
        return await this.sort.getSortedCo2Ratings();
    }

    async areCo2RatingsSorted(expectedOrder) {
        return await this.sort.areCo2RatingsSorted(expectedOrder);
    }

    // =========================
    // PAGINATION
    // =========================

    async getAllCo2Ratings() {
        return await this.pagination.getAllCo2Ratings();
    }

    async getTotalPages() {
        return await this.pagination.getTotalPages();
    }

    async goToPage(pageNumber) {
        return await this.pagination.goToPage(pageNumber);
    }

    // =========================
    // CATEGORY FILTER
    // =========================

    async getCategoryCheckbox(categoryName) {
        return await this.categoryFilter.getCategoryCheckbox(
            categoryName
        );
    }

    async selectCategory(categoryName) {
        return await this.categoryFilter.selectCategory(
            categoryName
        );
    }

    // =========================
    // PRODUCT LINKS
    // =========================

    async getVisibleProductUrls(state = 'filter_completed') {
        const cards = await $$(
            `[data-test="${state}"] a[data-test^="product-"]`
        );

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
