const { defineConfig } = require('cypress');
const { startShop } = require('./demo/shop');

module.exports = defineConfig({
  e2e: {
    async setupNodeEvents(on, config) {
      const shop = await startShop();
      config.baseUrl = shop.url;
      on('task', { resetShop: shop.reset });
      if (!config.isInteractive) on('after:run', () => { shop.close(); });
      return config;
    },
  },
});
