import { assert } from 'chai';

import { getScenarioExamples } from '../../utils/feature-data.js';
import { getUserByAlias } from '../../utils/test-users.js';

import LoginPage from '../../pageobjects/login.page.js';
import AccountPage from '../../pageobjects/account.page.js';

const testCases = getScenarioExamples(
  'Sign in with a registered user'
);

describe('Sign in with a registered user @smoke @regression', () => {

  for (const { user, fullName } of testCases) {

    it(`should sign in as ${user}`, async () => {

      // Given
      const credentials = getUserByAlias(user);

      await LoginPage.open();

      // When
      await LoginPage.signIn(
        credentials.email,
        credentials.password
      );
      await AccountPage.waitForLoginResult();

      // Then (diagnostics are collected only when the login failed)
      if (!(await AccountPage.isOnAccountPage())) {
        assert.fail(await AccountPage.getLoginDiagnostics());
      }

      // WDIO expect for element state: retries until the name renders
      await expect(AccountPage.header.navMenu).toHaveText(fullName);
    });

  }

});
