// Cypress clears browser state. Reset the server-side accounts and carts as well.
beforeEach(() => {
  cy.task('resetShop');
});
