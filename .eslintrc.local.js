module.exports = {
  rules: {
    // Warn about raw <table> usage - should use DataTable component instead
    "no-restricted-syntax": [
      "warn",
      {
        selector: "JSXElement[openingElement.name.name='table']",
        message:
          "Use the DataTable component instead of raw <table> for consistent styling and responsive behavior.",
      },
    ],
  },
};
