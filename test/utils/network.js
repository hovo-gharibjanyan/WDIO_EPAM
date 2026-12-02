/**
 * Record the statuses of POST responses from a URL. The traffic is only
 * observed (WebDriver BiDi events), requests are not intercepted.
 *
 * @param {string} url
 */
export async function watchPostResponses(url) {
    const statuses = [];

    const listener = ({ request, response }) => {
        if (request.method === 'POST' && request.url === url) {
            statuses.push(response.status);
        }
    };

    await browser.sessionSubscribe({ events: ['network.responseCompleted'] });
    browser.on('network.responseCompleted', listener);

    return {
        statuses,
        stop: () => browser.off('network.responseCompleted', listener)
    };
}
