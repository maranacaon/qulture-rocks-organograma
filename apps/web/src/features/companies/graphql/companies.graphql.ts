import { graphql } from "@/generated/graphql";

export const CompaniesDocument = graphql(`
  query Companies {
    companies {
      id
      name
      createdAt
    }
  }
`);

export const CompanyDocument = graphql(`
  query Company($id: ID!) {
    company(id: $id) {
      id
      name
      createdAt
    }
  }
`);

export const CreateCompanyDocument = graphql(`
  mutation CreateCompany($input: CreateCompanyInput!) {
    createCompany(input: $input) {
      id
      name
      createdAt
    }
  }
`);
