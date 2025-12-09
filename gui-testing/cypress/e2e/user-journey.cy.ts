describe("Dog Image Browser - Complete User Journey", () => {
  it("should complete a full user workflow", () => {
    // 1. User visits homepage
    cy.visit("/");

    // 2. User sees welcome message
    cy.get('[data-testid="page-title"]')
      .should("be.visible")
      .and("contain.text", "Dog Image Browser");

    cy.get('[data-testid="placeholder-message"]')
      .should("be.visible")
      .and("contain.text", 'Click "Get Random Dog" to see a cute dog!');

    // 3. User browses available breeds
    cy.get('[data-testid="breed-selector"] option', { timeout: 10000 }).should(
      "have.length.greaterThan",
      1
    );

    // Check first few breed options are loaded
    cy.get('[data-testid="breed-selector"] option')
      .first()
      .should("have.text", "All Breeds (Random)");

    // 4. User selects a specific breed
    cy.get('[data-testid="breed-selector"]').select("husky");
    cy.get('[data-testid="breed-selector"]').should("have.value", "husky");

    // 5. User fetches dog image
    cy.get('[data-testid="fetch-dog-button"]').click();

    // 6. User views the image
    cy.get('[data-testid="dog-image"]', { timeout: 10000 })
      .should("be.visible")
      .invoke("attr", "src")
      .should("include", "husky");

    // Placeholder should be gone
    cy.get('[data-testid="placeholder-message"]').should("not.exist");

    // 7. User selects different breed
    cy.get('[data-testid="breed-selector"]').select("corgi");
    cy.get('[data-testid="breed-selector"]').should("have.value", "corgi");

    // 8. User fetches another image
    cy.get('[data-testid="fetch-dog-button"]').click();
    cy.get('[data-testid="dog-image"]', { timeout: 10000 })
      .should("be.visible")
      .invoke("attr", "src")
      .should("include", "corgi");

    // 9. User selects "All Breeds"
    cy.get('[data-testid="breed-selector"]').select("");
    cy.get('[data-testid="breed-selector"]').should("have.value", "");

    // 10. User fetches random dog
    cy.get('[data-testid="fetch-dog-button"]').click();
    cy.get('[data-testid="dog-image"]', { timeout: 10000 })
      .should("be.visible")
      .invoke("attr", "src")
      .should("include", "images.dog.ceo");

    // Verify button returns to normal state
    cy.get('[data-testid="fetch-dog-button"]')
      .should("contain.text", "Get Random Dog")
      .and("not.be.disabled");
  });

  it("should handle error recovery workflow", () => {
    cy.visit("/");

    // Mock API failure
    cy.intercept("GET", "/api/dogs", {
      statusCode: 500,
      body: { error: "Server Error" },
    }).as("getDogError");

    // User tries to fetch dog - gets error
    cy.get('[data-testid="fetch-dog-button"]').click();
    cy.wait("@getDogError");

    // Error is displayed
    cy.get('[data-testid="error-message"]')
      .should("be.visible")
      .and("contain.text", "Failed to load dog image");

    // Remove intercept to allow normal API calls
    cy.intercept("GET", "/api/dogs").as("getDogSuccess");

    // User tries again - should succeed
    cy.get('[data-testid="fetch-dog-button"]').click();
    cy.wait("@getDogSuccess");

    // Wait for image to appear (which indicates success)
    cy.get('[data-testid="dog-image"]').should("be.visible");
    // Verify error message is not present
    cy.get('[data-testid="error-message"]').should("not.exist");
  });

  it("should demonstrate responsive behavior", () => {
    cy.visit("/");

    // Test mobile viewport
    cy.viewport(375, 667);
    cy.get('[data-testid="breed-selector"]').should("be.visible");
    cy.get('[data-testid="fetch-dog-button"]').should("be.visible");

    // Test tablet viewport
    cy.viewport(768, 1024);
    cy.get('[data-testid="breed-selector"]').should("be.visible");
    cy.get('[data-testid="fetch-dog-button"]').should("be.visible");

    // Test desktop viewport
    cy.viewport(1920, 1080);
    cy.get('[data-testid="breed-selector"]').should("be.visible");
    cy.get('[data-testid="fetch-dog-button"]').should("be.visible");
  });
});
