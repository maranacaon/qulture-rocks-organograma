import { graphql } from "@/generated/graphql";

export const EmployeesDocument = graphql(`
  query Employees($companyId: ID!) {
    employees(companyId: $companyId) {
      id
      name
      email
      picture
      managerId
      active
      createdAt
    }
  }
`);

export const CreateEmployeeDocument = graphql(`
  mutation CreateEmployee($input: CreateEmployeeInput!) {
    createEmployee(input: $input) {
      id
      companyId
      name
      email
      picture
      managerId
      active
      createdAt
    }
  }
`);

export const DeactivateEmployeeDocument = graphql(`
  mutation DeactivateEmployee($id: ID!) {
    deactivateEmployee(id: $id) {
      id
      active
    }
  }
`);
