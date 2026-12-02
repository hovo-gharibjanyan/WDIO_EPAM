/**
 * Visible text of an element without surrounding whitespace.
 * Shared by BasePage and BaseComponent so trimming works the same everywhere.
 */
export async function getTrimmedText(element) {
    return (await element.getText()).trim();
}
