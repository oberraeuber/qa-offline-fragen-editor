const { defineConfig } = require('@playwright/test');
module.exports = defineConfig({ testDir: '.', timeout: 20000, reporter: 'list', use: { locale: 'de-DE', viewport: { width: 1280, height: 900 } } });
