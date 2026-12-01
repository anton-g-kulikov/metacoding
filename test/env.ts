// Environment for every test, set before any module is loaded.
process.env.NODE_ENV = 'test';

// Disable ora spinner animations in tests to prevent hanging
process.env.CI = 'true';

// Tests read what the CLI logs. Keep it free of color codes, which chalk adds
// when color is on, as it can be under npm publish.
process.env.FORCE_COLOR = '0';
