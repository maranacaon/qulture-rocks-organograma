import type { HierarchyEmployee } from './hierarchy.entity.js';
import { buildOrgTree } from './org-tree.entity.js';

const createdAt = new Date('2026-01-01T00:00:00Z');

function member(
  id: string,
  managerId: string | null,
  name = id,
): HierarchyEmployee {
  return {
    id,
    companyId: 'company',
    active: true,
    name,
    email: `${id}@example.test`,
    picture: null,
    managerId,
    createdAt,
  };
}

describe('buildOrgTree', () => {
  it('builds roots and reports recursively', () => {
    const tree = buildOrgTree([
      member('report', 'manager'),
      member('root', null),
      member('manager', 'root'),
    ]);

    expect(tree).toEqual([
      {
        employee: expect.objectContaining({ id: 'root' }),
        reports: [
          {
            employee: expect.objectContaining({ id: 'manager' }),
            reports: [
              {
                employee: expect.objectContaining({ id: 'report' }),
                reports: [],
              },
            ],
          },
        ],
      },
    ]);
  });

  it('sorts roots and each level by name', () => {
    const tree = buildOrgTree([
      member('root-z', null, 'Zulu'),
      member('root-a', null, 'Alpha'),
      member('report-z', 'root-a', 'Zulu report'),
      member('report-a', 'root-a', 'Alpha report'),
    ]);

    expect(tree.map((node) => node.employee.id)).toEqual(['root-a', 'root-z']);
    expect(tree[0].reports.map((node) => node.employee.id)).toEqual([
      'report-a',
      'report-z',
    ]);
  });

  it('treats an employee whose manager is outside the result as a root', () => {
    const tree = buildOrgTree([member('orphan', 'missing')]);

    expect(tree.map((node) => node.employee.id)).toEqual(['orphan']);
  });

  it('rejects stored data that contains a cycle', () => {
    const build = () =>
      buildOrgTree([member('a', 'b'), member('b', 'a'), member('root', null)]);

    expect(build).toThrow('A manager cannot report');
  });
});
