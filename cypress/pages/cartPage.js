const field = name => cy.get(`[data-cy="${name}"]`);

export const cartPage = {
  visit() {
    cy.visit('/');
    field('cart-link').click();
    cy.location('pathname').should('eq', '/cart');
  },

  addNotebook() {
    cy.visit('/');
    field('add-notebook').click();
    cy.location('pathname').should('eq', '/cart');
  },

  updateQuantity(quantity) {
    field('quantity').clear().type(String(quantity));
    field('update').click();
  },

  removeNotebook() {
    field('remove').click();
  },

  expectEmpty() {
    field('empty').should('be.visible');
    field('cart-line').should('not.exist');
    field('total').should('have.text', '0.00 USD');
  },

  expectNotebook(quantity, total) {
    field('cart-line').should('have.length', 1).within(() => {
      field('product-name').should('have.text', 'Notebook');
      field('unit-price').should('have.text', '12.50 USD');
      field('quantity').should('have.value', String(quantity));
      field('line-total').should('have.text', total);
    });
    field('total').should('have.text', total);
  },
};
