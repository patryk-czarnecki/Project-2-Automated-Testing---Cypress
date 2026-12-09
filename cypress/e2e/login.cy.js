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

  const rejected = [
    ['wrong password', member.email, 'Wrong-demo-value', 'Invalid credentials.'],
    ['unknown email', 'unknown@example.test', member.password, 'Invalid credentials.'],
    ['missing email', '', member.password, 'Enter an email.'],
    ['missing password', member.email, '', 'Enter a password.'],
  ];

  for (const [reason, email, password, message] of rejected) {
    it(`keeps the visitor signed out for a ${reason}`, () => {
      accountPage.visit();
      accountPage.submit('login', email, password);
      accountPage.expectError(message);
    });
  }
});
