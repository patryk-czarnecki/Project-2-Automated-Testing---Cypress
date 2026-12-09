# Cypress E2E tests for a local shop simulator

This project tests three shopper journeys in a controlled local simulator. A returning member should stay signed in, a new account should work after logout, and a guest cart should retain the correct items and charges. The suite sends all shop requests to the loopback interface. Its scope ends at the cart, before checkout, payment or fulfilment.

## Scenarios

| Area | Cases | What the tests check |
| --- | ---: | --- |
| [Login](cypress/e2e/login.cy.js) | 5 | A valid login shows the member's email after a reload. A wrong password, unknown email, missing email and missing password each produce the expected error and leave the account page in guest mode. |
| [Registration](cypress/e2e/registration.cy.js) | 2 | A new user can log out and sign in again. A duplicate registration leaves the visitor signed out, rejects the proposed replacement password and preserves the original member's login. |
| [Guest cart](cypress/e2e/cart.cy.js) | 3 | One notebook costs 12.50 USD. Two cost 25.00 USD. Removal leaves zero lines and a 0.00 USD total. Each case reopens the cart to check what the server saved. |

## How it works

The [simulator](demo/shop.js) uses Node's built-in HTTP server, HTML forms and one product. Accounts and carts live in memory. An HTTP-only cookie identifies a visitor across requests. The simulator accepts fictional registration addresses under `example.test`. Use the supplied [demo accounts](cypress/fixtures/accounts.json) for this exercise.

[Cypress configuration](cypress.config.js) starts the server on a free loopback port and sets the base URL before the browser opens. Cypress isolates browser state between tests. A [beforeEach hook](cypress/support/e2e.js) clears server state and restores one member account. Each test can run alone. The [account](cypress/pages/accountPage.js) and [cart](cypress/pages/cartPage.js) page objects scope form actions and assertions using relative paths, form fields and stable test attributes.

## Run locally

Use Node.js 24 and npm. On Linux, install the [Cypress system prerequisites](https://docs.cypress.io/app/get-started/install-cypress#Linux-Prerequisites), including Xvfb. From the repository root, run:

```sh
npm ci
npx --no-install cypress install
npm test
```

The install command ensures the matching Cypress binary is present even when npm skips dependency install scripts. No store account, database or separate server command is required. `npm test` uses bundled Electron by default. To use an installed Chrome or Chromium browser, run one of these commands:

```sh
npm test -- --browser chrome
npm test -- --browser chromium
```

Run one spec with `npm test -- --spec cypress/e2e/registration.cy.js`. For interactive use, run `npm run open` and select E2E Testing.

## Verification

The pilot login case passed twice in succession in headless Electron 150 before the other nine cases were migrated. The complete suite then passed twice in Electron (10/10 each time). Two further full runs passed in headless Chromium 156 (10/10 each) on Node.js 24.22.3 with Cypress 16.5.1. Each full run produced three JUnit XML files with ten distinct test cases and zero skipped cases.

Two isolated changes to the simulator checked whether the browser tests could detect an incorrect result:

| Deliberate fault | Observed outcome |
| --- | --- |
| Omit the account write but still show the new user as signed in | Registration failed at the next login after logout. The duplicate-account case still passed (1 passed, 1 failed). |
| Keep the cart quantity at one after an update to two | The update test read one when it reopened the cart. The add and remove cases still passed (2 passed, 1 failed). |

These checks cover this simulator and its fixture data. The original public-store scenarios were reviewed from source and were not rerun.

## CI and reports

The [GitHub Actions workflow](.github/workflows/cypress-tests.yml) runs on pull requests targeting `main`, pushes to `main` and manual dispatch. It performs `npm ci`, installs the pinned Cypress binary and runs the suite in headless Chrome. It uploads JUnit XML and any failure screenshots as the `cypress-results` artifact.

Local headless runs write one XML per spec under `reports/run-<timestamp>/`. Cypress stores failure screenshots under `cypress/screenshots/`.

## Archive

The [previous workflow screenshot](screenshots/github_actions_run.png) and [Jira integration screenshot](screenshots/github_jira_integrations.png) come from the earlier project. Current test results are recorded in the JUnit reports.
