// data-test values the catalog adds to the product grid
// once an action has finished.
export const STATE = {
    SEARCH: 'search_completed',
    FILTER: 'filter_completed',
    SORT: 'sorting_completed'
};

/**
 * @param {string} state one of STATE
 */
export function getStateContainer(state) {
    return $(`[data-test="${state}"]`);
}
