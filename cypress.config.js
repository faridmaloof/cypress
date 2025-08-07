const { defineConfig } = require("cypress");

module.exports = defineConfig({
  e2e: {
    supportFile: false,
    experimentalStudio: false,
    defaultCommandTimeout: 10000,
    setupNodeEvents(on, config) {},
  },
});
