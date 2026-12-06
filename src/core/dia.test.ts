import { describe, expect, it } from 'vitest';
import { diaMadrid } from './dia';

describe('diaMadrid', () => {
  it('cerca de medianoche usa el día de Madrid, no el UTC', () => {
    expect(diaMadrid(new Date('2026-07-01T22:30:00Z'))).toBe('2026-07-02');
    expect(diaMadrid(new Date('2026-12-31T23:30:00Z'))).toBe('2027-01-01');
    expect(diaMadrid(new Date('2026-12-31T22:30:00Z'))).toBe('2026-12-31');
  });
});
