import { accountPage } from '../pages/accountPage';
import { member, newUser } from '../fixtures/accounts.json';

describe('Registration', () => {
  it('creates an account that can sign in again after logout', () => {
    accountPage.visit();
    accountPage.submit('register', newUser.email, newUser.password);
    accountPage.expectMember(newUser.email);
    cy.get('[data-cy="logout"]').click();
    accountPage.expectGuest();
    accountPage.submit('login', newUser.email, newUser.password);
    accountPage.expectMember(newUser.email);
  });

  it('rejects a duplicate email and preserves the original credentials', () => {
    accountPage.visit();
    accountPage.submit('register', member.email, newUser.password);
    accountPage.expectError('Email already registered.');
    accountPage.submit('login', member.email, newUser.password);
    accountPage.expectError('Invalid credentials.');
    accountPage.submit('login', member.email, member.password);
    accountPage.expectMember(member.email);
  });
});
