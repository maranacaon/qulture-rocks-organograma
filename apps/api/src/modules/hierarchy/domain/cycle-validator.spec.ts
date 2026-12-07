import { wouldCreateCycle } from './cycle-validator.js';

function lookupFrom(managers: Record<string, string | null>) {
  return (id: string) => managers[id];
}

describe('wouldCreateCycle', () => {
  const chain = lookupFrom({
    ceo: null,
    vp: 'ceo',
    director: 'vp',
    manager: 'director',
  });

  it('allows a manager that is not below the employee', () => {
    expect(wouldCreateCycle('manager', 'ceo', chain)).toBe(false);
  });

  it('allows assigning a manager to someone at the top of the chain', () => {
    const orphans = lookupFrom({ a: null, b: null });

    expect(wouldCreateCycle('a', 'b', orphans)).toBe(false);
  });

  it('detects a direct report becoming their own manager', () => {
    expect(wouldCreateCycle('vp', 'director', chain)).toBe(true);
  });

  it('detects an indirect report becoming their own manager', () => {
    expect(wouldCreateCycle('ceo', 'manager', chain)).toBe(true);
  });

  it('detects the employee being assigned to themselves', () => {
    expect(wouldCreateCycle('vp', 'vp', chain)).toBe(true);
  });

  it('allows moving between sibling branches', () => {
    const tree = lookupFrom({
      root: null,
      left: 'root',
      right: 'root',
      leftChild: 'left',
    });

    expect(wouldCreateCycle('leftChild', 'right', tree)).toBe(false);
  });

  it('stops when a manager is unknown', () => {
    expect(wouldCreateCycle('a', 'ghost', () => undefined)).toBe(false);
  });

  it('terminates on data that already contains a cycle elsewhere', () => {
    const corrupted = lookupFrom({ x: 'y', y: 'x' });

    expect(wouldCreateCycle('a', 'x', corrupted)).toBe(false);
  });
});
