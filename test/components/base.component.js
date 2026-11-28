import { getTrimmedText } from '../utils/element-text.js';

export const PRODUCT_CARD = 'a[data-test^="product-"]';
export const PRODUCT_NAME = '[data-test="product-name"]';

export default class BaseComponent {

    async getTrimmedText(element) {
        return await getTrimmedText(element);
    }

    /**
     * All product cards inside a container (e.g. the sorted grid).
     */
    async getCards(container) {
        return await container.$$(PRODUCT_CARD);
    }

    async getCardName(card) {
        return await this.getTrimmedText(card.$(PRODUCT_NAME));
    }
}
