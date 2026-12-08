import { graphql } from "@/generated/graphql";

export const DirectReportsDocument = graphql(`
  query DirectReports($employeeId: ID!) {
    directReports(employeeId: $employeeId) {
      id
      name
      email
      picture
      managerId
    }
  }
`);

export const PeersDocument = graphql(`
  query Peers($employeeId: ID!) {
    peers(employeeId: $employeeId) {
      id
      name
      email
      picture
      managerId
    }
  }
`);

export const SecondLevelReportsDocument = graphql(`
  query SecondLevelReports($employeeId: ID!) {
    secondLevelReports(employeeId: $employeeId) {
      id
      name
      email
      picture
      managerId
    }
  }
`);

export const AssignManagerDocument = graphql(`
  mutation AssignManager($input: AssignManagerInput!) {
    assignManager(input: $input) {
      id
      managerId
    }
  }
`);
