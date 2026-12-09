import { cartPage } from '../pages/cartPage';

describe('Guest cart', () => {
  beforeEach(() => {
    cartPage.visit();
    cartPage.expectEmpty();
    cartPage.addNotebook();
    cartPage.expectNotebook(1, '12.50 USD');
  });

  it('keeps the added notebook when the cart is reopened', () => {
    cartPage.visit();
    cartPage.expectNotebook(1, '12.50 USD');
  });

  it('saves the new quantity and recalculates both totals', () => {
    cartPage.updateQuantity(2);
    cartPage.visit();
    cartPage.expectNotebook(2, '25.00 USD');
  });

  it('removes the line and resets the cart total', () => {
    cartPage.removeNotebook();
    cartPage.visit();
    cartPage.expectEmpty();
  });
});
