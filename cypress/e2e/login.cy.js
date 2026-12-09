import { accountPage } from '../pages/accountPage';
import { member } from '../fixtures/accounts.json';

describe('Login', () => {
  it('keeps the seeded member signed in across requests', () => {
    accountPage.visit();
    accountPage.submit('login', member.email, member.password);
    accountPage.expectMember(member.email);
    cy.reload();
    accountPage.expectMember(member.email);
  });
});
