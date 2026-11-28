import test from 'node:test';
import assert from 'node:assert/strict';
import {
  addDays,
  buildQuoteUrl,
  buildTooltipLines,
  computeUnit,
  createReservation,
  dateKey,
  getGrid,
  isDateAllowed,
  UNITS
} from '../mock-server/grid.js';

const TODAY = dateKey();
const defaultGrid = () => getGrid({ clubId: 'club-north', buildingId: 'bld-a', floor: 'F12', date: TODAY });

test('mock floor covers four statuses, expiring stripe and pending badge', () => {
  const { units } = defaultGrid();
  const statuses = new Set(units.map((unit) => unit.status));
  for (const status of ['leased', 'vacant', 'reserved', 'non-leasable']) {
    assert.ok(statuses.has(status), `missing status: ${status}`);
  }
  assert.ok(units.some((unit) => unit.expiringSoon), 'missing expiring-within-30-days case');
  assert.ok(units.some((unit) => unit.pendingStart), 'missing pending lease start case');
  assert.ok(units.some((unit) => unit.kind === 'workstation-area' && unit.counts.leased > 0 && unit.counts.reserved > 0),
    'missing mixed workstation-area case for mini bars');
  for (const unit of units) {
    const allocated = Object.values(unit.counts).reduce((sum, value) => sum + value, 0);
    assert.equal(allocated, unit.workstation_count, `workstation total mismatch on ${unit.unit_no}`);
  }
});

test('summary cards expose numerators and denominators', () => {
  const { summary } = defaultGrid();
  assert.match(summary.activeOccupancy, /^\d+\/\d+$/);
  assert.match(summary.contractedOccupancy, /^\d+\/\d+$/);
  assert.equal(summary.totalWorkstations, summary.activeLeaseWorkstations
    + summary.pendingLeaseStarts + summary.reserved + summary.vacant);
  assert.ok(summary.contractedWorkstations >= summary.activeLeaseWorkstations);
  assert.ok(summary.expiringWithin30Days > 0);
});

test('advisor tooltip for reservations owned by others hides the company name', () => {
  for (const unitNo of ['A-1203', 'A-1202']) {
    const unit = UNITS.find((item) => item.unit_no === unitNo);
    const view = computeUnit(unit, TODAY);
    const tooltip = buildTooltipLines(view, 'advisor').join(' | ');
    assert.ok(tooltip.includes('Reserved by others') || tooltip.includes('Leased to'), unitNo);
    assert.ok(!tooltip.includes(unit.segments.find((s) => s.owner === 'others').counterpartyName),
      `company name leaked in tooltip for ${unitNo}`);
  }
  const reservedUnit = computeUnit(UNITS.find((u) => u.unit_no === 'A-1203'), TODAY);
  assert.equal(reservedUnit.status, 'reserved');
  assert.ok(buildTooltipLines(reservedUnit, 'advisor').join(' ').includes('Reserved by others'));
});

test('quote navigation URL carries the selected unit id', () => {
  const unit = UNITS.find((item) => item.unit_no === 'A-1205');
  const url = buildQuoteUrl(unit.id);
  assert.ok(url.startsWith('/sales/quote?'));
  assert.ok(url.includes(unit.id));
});

test('date picker window accepts today plus 180 days only', () => {
  assert.equal(isDateAllowed(TODAY), true);
  assert.equal(isDateAllowed(addDays(TODAY, 180)), true);
  assert.equal(isDateAllowed(addDays(TODAY, 181)), false);
  assert.equal(isDateAllowed(addDays(TODAY, -1)), false);
  const future = getGrid({ clubId: 'club-north', buildingId: 'bld-a', floor: 'F12', date: addDays(TODAY, 20) });
  const pendingUnit = future.units.find((unit) => unit.unit_no === 'A-1204');
  assert.equal(pendingUnit.status, 'leased');
  assert.equal(pendingUnit.pendingStart, false);
});

test('reservation flow updates in-memory status', () => {
  const unit = UNITS.find((item) => item.unit_no === 'A-1102');
  const record = createReservation({ unitId: unit.id, leadId: 'lead-02', days: 10, date: TODAY });
  assert.equal(record.unitId, unit.id);
  assert.equal(record.leadId, 'lead-02');
  assert.equal(record.expiresAt, addDays(TODAY, 10));
  const updated = getGrid({ clubId: 'club-north', buildingId: 'bld-a', floor: 'F11', date: TODAY });
  assert.equal(updated.units.find((item) => item.unit_no === 'A-1102').status, 'reserved');
  assert.throws(() => createReservation({ unitId: unit.id, leadId: 'lead-01', days: 5, date: TODAY }));
});
