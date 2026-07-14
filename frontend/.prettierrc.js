const fabric = require('@umijs/fabric');

module.exports = {
  ...fabric.prettier,
  "endOfLine": "auto",
  "jsxBracketSameLine": true,
  "semi": true,
  "tabWidth": 2,
};
