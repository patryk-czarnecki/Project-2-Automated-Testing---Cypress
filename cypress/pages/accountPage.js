export const accountPage = {
  visit() {
    cy.visit('/');
    cy.get('[data-cy="account-link"]').click();
  },

  submit(form, email, password) {
    cy.get(`[data-cy="${form}"]`).within(() => {
      if (email) cy.get('[name=email]').type(email);
      if (password) cy.get('[name=password]').type(password, { log: false });
      cy.get('button').click();
    });
  },

  expectMember(email) {
    cy.location('pathname').should('eq', '/account');
    cy.get('[data-cy="member-email"]').should('be.visible').and('have.text', email);
    cy.get('[data-cy="login"]').should('not.exist');
  },
};
