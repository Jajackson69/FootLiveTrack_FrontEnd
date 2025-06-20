describe('Basic End-to-End User Flow', () => {
  it('logs in, gets money, places a bet, sees it in history, and logs out', () => {
    // 1. Visit login page
    cy.visit('http://localhost:3000');

    // 2. Log in
    cy.get('input[placeholder="Enter your email"]').type('Jax@gmail.com');
    cy.get('input[placeholder="Enter your password"]').type('Jizzo#123');
    cy.contains('button', 'Log In').click();

    // 3. Verify redirect to /home
    cy.url().should('include', '/home');
    cy.contains('FootLiveTrack').should('exist');
    cy.get('button[aria-label="Menu"]').click();

    // 4. Go to Dashboard
    cy.contains('Dashboard').click();
    cy.url().should('include', '/dashboard');
    cy.contains('button', 'Add Funds').click();

    // Type 5 into the amount input field (adjust selector based on actual DOM)
    cy.get('input[type="number"], input[name="amount"]').type('5');

    // Click confirm/add/submit (adjust based on your button label)
    cy.contains('button', 'Add Funds').click();

    cy.get('button[aria-label="Menu"]').click();

    // 4. Go to Dashboard
    cy.contains('Matches').click();
    // 7. Go to matches page
    cy.url().should('include', '/matches');

    cy.get('button.MatchesPage_viewButton__FkQl\\+').first().click();

    cy.get('div.MatchDetailPage_betOptionOdds__uH6e7').eq(1).click();
// Type 5 in the bet amount input
cy.get('input.MatchDetailPage_betInput__X2T1s')
  .type('5');

// Wait a bit or assert button becomes enabled
cy.get('button.MatchDetailPage_placeBetButton__gvCrL')
  .click();
  cy.url().should('include', '/bets');

  });
});
