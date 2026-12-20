import vue from "eslint-plugin-vue";
import tsParser from "@typescript-eslint/parser";
import { configs } from "eslint-config-airbnb-extended";

const withoutImportRules = (items) =>
  items.map((item) => {
    if (!item.rules) return item;
    const rules = Object.fromEntries(
      Object.entries(item.rules).filter(
        ([name]) => !name.startsWith("import-x/") && !name.startsWith("@stylistic/"),
      ),
    );
    return { ...item, rules };
  });

export default [
  {
    ignores: [
      "**/.nuxt/**",
      "**/.output/**",
      "**/node_modules/**",
      "**/dist/**",
      "**/public/**",
    ],
  },
  ...vue.configs["flat/recommended"],
  ...withoutImportRules(configs.base.recommended),
  {
    files: ["**/*.{ts,mjs}"],
    languageOptions: {
      parser: tsParser,
      parserOptions: { sourceType: "module" },
    },
  },
  {
    files: ["**/*.vue"],
    languageOptions: {
      parserOptions: {
        parser: tsParser,
        extraFileExtensions: [".vue"],
        sourceType: "module",
      },
    },
  },
  {
    files: ["**/*.{ts,vue,mjs}"],
    rules: {
      "no-undef": "off",
      "no-console": ["error", { allow: ["warn", "error", "log"] }],
      "no-use-before-define": ["error", { functions: false, classes: false, variables: false }],
      "no-restricted-syntax": "off",
      "curly": "off",
      "prefer-destructuring": "off",
      "no-shadow": "off",
      "no-empty": ["error", { allowEmptyCatch: true }],
      "no-continue": "off",
      "no-plusplus": "off",
      "no-await-in-loop": "off",
      "no-param-reassign": "off",
      "no-nested-ternary": "off",
      "no-void": "off",
      "max-classes-per-file": "off",
      "class-methods-use-this": "off",
      "import/extensions": "off",
      "import/no-unresolved": "off",
      "import/no-extraneous-dependencies": "off",
      "import/prefer-default-export": "off",
      "vue/multi-word-component-names": "off",
      "vue/max-attributes-per-line": "off",
      "vue/singleline-html-element-content-newline": "off",
      "vue/html-self-closing": "off",
      "vue/require-default-prop": "off",
      "vue/attributes-order": "off",
      "vue/no-v-html": "off",
    },
  },
];
