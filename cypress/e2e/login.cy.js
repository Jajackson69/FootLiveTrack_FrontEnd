describe('Login as regular user', () => {
  it('logs in and redirects to /home', () => {
    cy.visit('http://localhost:3000')

    cy.get('input[placeholder="Enter your email"]').type('Jax@gmail.com')
    cy.get('input[placeholder="Enter your password"]').type('Jizzo#123')

    cy.contains('button', 'Log In').click()

    cy.url().should('include', '/home')

    cy.contains('FootLiveTrack').should('exist') // or other UI check after login
  })
})
