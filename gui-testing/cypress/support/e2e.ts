// Import commands.js using ES2015 syntax:
import "./commands";
import "cypress-axe";

// Alternatively you can use CommonJS syntax:
// require('./commands')

// Disable animations in tests for more consistent behavior
Cypress.on("window:before:load", (win) => {
  if (win.document && win.document.body) {
    win.document.body.style.transition = "none";
    win.document.body.style.animation = "none";
  }
});
