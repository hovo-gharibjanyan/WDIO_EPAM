/**
 * Guest data with a unique e-mail per run,
 * so every order can be told apart in the backend.
 *
 * @param {Object} template "guest" section of data/checkout.json
 */
export function createGuest({ emailPrefix, emailDomain, firstName, lastName }) {
    return {
        email: `${emailPrefix}+${Date.now()}@${emailDomain}`,
        firstName,
        lastName
    };
}
