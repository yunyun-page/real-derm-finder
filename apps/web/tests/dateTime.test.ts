import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { formatUpdatedDateTimeKst } from '../src/utils/dateTime.ts';

describe('formatUpdatedDateTimeKst', () => {
  it('formats KST timestamps identically across calls and guards invalid input', () => {
    const sampleIso = '2026-11-03T06:45:00.000Z';
    const first = formatUpdatedDateTimeKst(sampleIso);
    const second = formatUpdatedDateTimeKst(sampleIso);
    const midnightUtc = formatUpdatedDateTimeKst('2026-12-31T15:05:00.000Z');

    assert.equal(first, '2026.11.03 15:45');
    assert.equal(second, first);
    assert.equal(midnightUtc, '2027.01.01 00:05');
    assert.equal(formatUpdatedDateTimeKst(null), '');
    assert.equal(formatUpdatedDateTimeKst('not-a-date'), '');
  });
});
