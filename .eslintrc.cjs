module.exports = {
  'env': {
      'browser': true,
      'es2021': true
  },
  'extends': [
      'love',
      'eslint:recommended',
      'plugin:@typescript-eslint/recommended'
  ],
  'overrides': [
      {
          'env': {
              'node': true
          },
          'files': [
              '.eslintrc.{js,cjs}'
          ],
          'parserOptions': {
              'sourceType': 'script'
          }
      }
  ],
  'parser': '@typescript-eslint/parser',
  'parserOptions': {
      'ecmaVersion': 'latest',
      'sourceType': 'module'
  },
  'plugins': [
      '@typescript-eslint'
  ],
  'rules': {
      '@typescript-eslint/semi': [2, 'always'],
      '@typescript-eslint/quotes': [2, 'single']
  }
}