describe("Dog Image Browser - Accessibility Tests", () => {
  beforeEach(() => {
    cy.visit("/");
    cy.injectAxe();
  });

  it("should have no detectable accessibility violations on initial load", () => {
    // Check accessibility - if there are minor violations, we'll investigate
    cy.checkA11y();
  });

  it("should have no accessibility violations when dog image is displayed", () => {
    // Mock API response to ensure consistent testing
    cy.intercept("GET", "**/api/dogs", {
      statusCode: 200,
      body: {
        message: "https://images.dog.ceo/breeds/husky/n02110185_1469.jpg",
        status: "success",
      },
    }).as("getDog");

    // Fetch dog image
    cy.get('[data-testid="fetch-dog-button"]').click();
    cy.wait("@getDog");

    // Wait for image to load
    cy.get('[data-testid="dog-image"]').should("be.visible");

    // Check accessibility
    cy.checkA11y();
  });

  it("should have no accessibility violations when error is displayed", () => {
    // Mock API failure
    cy.intercept("GET", "**/api/dogs", {
      statusCode: 500,
      body: {
        error: "Internal Server Error",
      },
    }).as("getDogError");

    // Trigger error
    cy.get('[data-testid="fetch-dog-button"]').click();
    cy.wait("@getDogError");

    // Wait for error to display
    cy.get('[data-testid="error-message"]').should("be.visible");

    // Check accessibility
    cy.checkA11y();
  });

  it("should have proper focus indicators", () => {
    cy.get('[data-testid="fetch-dog-button"]').focus().should("have.focus");

    cy.get('[data-testid="breed-selector"]').focus().should("have.focus");
  });

  it("should support keyboard navigation", () => {
    // Test manual focus navigation since tab key simulation is limited in Cypress
    cy.get('[data-testid="breed-selector"]').focus();
    cy.focused().should("have.attr", "data-testid", "breed-selector");

    cy.get('[data-testid="fetch-dog-button"]').focus();
    cy.focused().should("have.attr", "data-testid", "fetch-dog-button");

    // Test Enter key on button
    cy.focused().type("{enter}");
    cy.get('[data-testid="dog-image"]', { timeout: 10000 }).should("be.visible");
  });

  it("should have proper ARIA attributes", () => {
    // Check for proper alt text on images
    cy.intercept("GET", "**/api/dogs", {
      statusCode: 200,
      body: {
        message: "https://images.dog.ceo/breeds/husky/n02110185_1469.jpg",
        status: "success",
      },
    }).as("getDog");

    cy.get('[data-testid="fetch-dog-button"]').click();
    cy.wait("@getDog");

    cy.get('[data-testid="dog-image"]')
      .should("be.visible")
      .and("have.attr", "alt", "Random dog");
  });
});
