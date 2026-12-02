// Sorting rules shared by sort.e2e.js and filter-and-sort.e2e.js.
// Keys match the "expectedOrder" column in features/catalog.feature.
export const comparators = {
    'ascending name': (a, b) =>
        a.name.localeCompare(b.name, 'en', { sensitivity: 'base' }),

    'descending name': (a, b) =>
        b.name.localeCompare(a.name, 'en', { sensitivity: 'base' }),

    'ascending price': (a, b) => a.price - b.price,

    'descending price': (a, b) => b.price - a.price
};

export function getComparator(expectedOrder) {
    const comparator = comparators[expectedOrder];

    if (!comparator) {
        throw new Error(`Unknown expected order: ${expectedOrder}`);
    }

    return comparator;
}
