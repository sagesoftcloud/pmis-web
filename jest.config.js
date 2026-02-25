module.exports = {
  preset: '@vue/cli-plugin-unit-jest/presets/no-babel',
  moduleFileExtensions: [
    'js',
    'json',
    'vue'
  ],
  transformIgnorePatterns: [
    'node_modules/(?!(session-plugin|maroon-vue-components|vuetify))'
  ],
  setupFiles: ['<rootDir>/src/tests/setup.js', 'jest-canvas-mock']

}
