import type { CodegenConfig } from "@graphql-codegen/cli";

const config: CodegenConfig = {
  schema: "../api/src/schema.gql",
  documents: [
    "src/features/companies/graphql/companies.graphql.ts",
    "src/features/employees/graphql/employees.graphql.ts",
    "src/features/org-chart/graphql/org-chart.graphql.ts",
  ],
  generates: {
    "src/generated/graphql/": {
      preset: "client",
      presetConfig: {
        fragmentMasking: false,
      },
      config: {
        scalars: {
          DateTime: "string",
        },
        useTypeImports: true,
      },
    },
  },
};

export default config;
