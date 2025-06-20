describe('Basic End-to-End User Flow', () => {
  it('logs in, places a bet, sees it in history, and logs out', () => {
    // 1. Visit login page
    cy.visit('http://localhost:3000');

    // 2. Log in
    cy.get('input[placeholder="Enter your email"]').type('Jax@gmail.com');
    cy.get('input[placeholder="Enter your password"]').type('Jizzo#123');
    cy.contains('button', 'Log In').click();

    // 3. Verify redirect to /home
    cy.url().should('include', '/home');
    cy.contains('FootLiveTrack').should('exist');

    // 4. Place a bet on the first available match
    cy.get('.match-card').first().within(() => {
      cy.get('input[type="number"]').type('0.05'); // Bet amount
      cy.contains('button', 'Place Bet').click();
    });

    // 5. Check bet appears in bet history
    cy.contains('My Bets').click();
    cy.contains('0.05').should('exist'); // Adjust selector as needed

    // 6. Log out
    cy.contains('button', 'Logout').click();
    cy.url().should('include', '/login');
  });
});