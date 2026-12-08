import { describe, expect, it } from "vitest";
import { createOrgChartLayout, type OrgChartEmployee } from "./org-chart-layout";

const createdAt = "2026-01-01T00:00:00.000Z";

function employee(
  id: string,
  name: string,
  managerId: string | null,
): OrgChartEmployee {
  return {
    __typename: "Employee",
    id,
    name,
    email: `${id}@example.test`,
    picture: null,
    managerId,
    active: true,
    createdAt,
  };
}

describe("createOrgChartLayout", () => {
  it("creates one node per employee and one edge per valid manager", () => {
    const layout = createOrgChartLayout(
      [
        employee("root", "Root", null),
        employee("report", "Report", "root"),
      ],
      "",
    );

    expect(layout.nodes).toHaveLength(2);
    expect(layout.edges).toEqual([
      expect.objectContaining({ source: "root", target: "report" }),
    ]);
  });

  it("treats a manager outside the active list as a root node", () => {
    const layout = createOrgChartLayout(
      [employee("orphan", "Orphan", "missing")],
      "",
    );

    expect(layout.edges).toEqual([]);
  });

  it("marks the employees matching a search", () => {
    const layout = createOrgChartLayout(
      [employee("ana", "Ana Souza", null), employee("bruno", "Bruno", null)],
      "souza",
    );

    expect(layout.nodes.find((node) => node.id === "ana")?.data).toMatchObject({
      isSearchMatch: true,
      isDimmed: false,
    });

    expect(layout.nodes.find((node) => node.id === "bruno")?.data).toMatchObject({
      isSearchMatch: false,
      isDimmed: true,
    });
  });

  it("marks employees who have direct reports", () => {
    const layout = createOrgChartLayout(
      [
        employee("root", "Root", null),
        employee("report", "Report", "root"),
      ],
      "",
    );

    expect(
      layout.nodes.find((node) => node.id === "root")?.data.hasReports,
    ).toBe(true);
    expect(
      layout.nodes.find((node) => node.id === "report")?.data.hasReports,
    ).toBe(false);
  });
});
