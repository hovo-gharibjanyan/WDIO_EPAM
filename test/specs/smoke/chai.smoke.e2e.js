
import { expect as chaiExpect } from 'chai';

describe('Chai integration test', () => {
  it('should verify the home page', async () => {
    await browser.url('https://practicesoftwaretesting.com/');

    const bodyIsDisplayed = await $('body').isDisplayed();

    // Chai Assert


    // Chai Expect
    chaiExpect(bodyIsDisplayed).to.equal(true);

    // Chai Should

  });
});
