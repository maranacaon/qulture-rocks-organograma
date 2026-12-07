export type ManagerLookup = (employeeId: string) => string | null | undefined;

export function wouldCreateCycle(
  employeeId: string,
  newManagerId: string,
  managerOf: ManagerLookup,
): boolean {
  const visited = new Set<string>();
  let current: string | null | undefined = newManagerId;

  while (current != null && !visited.has(current)) {
    if (current === employeeId) {
      return true;
    }

    visited.add(current);
    current = managerOf(current);
  }

  return false;
}
