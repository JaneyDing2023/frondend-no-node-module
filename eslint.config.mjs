import nextTypescript from "eslint-config-next/typescript";
import prettier from "eslint-config-prettier";

const config = [
  // ...nextCoreWebVitals,
  ...nextTypescript,
  prettier,
  {
    languageOptions: {
      globals: {
        vitest: true,
      },
    },
  },
];

export default config;
