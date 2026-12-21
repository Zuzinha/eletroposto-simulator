import assert from 'node:assert/strict';
import test from 'node:test';
import {
  calculateProjection,
  calculateScenario,
  calculateScenarios,
  calculateSensitivity,
  DEFAULT_INPUT,
  getSitePreset,
  SITE_PRESETS,
} from '../src/calculator.js';

const closeTo = (actual, expected, tolerance = 0.01) => {
  assert.ok(Math.abs(actual - expected) <= tolerance, `${actual} should be close to ${expected}`);
};

test('calculates the default monthly scenario', () => {
  const result = calculateScenario(DEFAULT_INPUT);
  closeTo(result.energySoldKwh, 6048);
  closeTo(result.grossRevenue, 13305.6);
  closeTo(result.monthlyResult, 2802.016);
  closeTo(result.paybackMonths, 42.827, 0.01);
});

test('returns no payback when the operation loses money', () => {
  const result = calculateScenario({ ...DEFAULT_INPUT, occupancyPercent: 1 });
  assert.ok(result.monthlyResult < 0);
  assert.equal(result.paybackMonths, null);
});

test('break-even occupancy produces an approximately zero result', () => {
  const base = calculateScenario(DEFAULT_INPUT);
  const breakEven = calculateScenario({
    ...DEFAULT_INPUT,
    occupancyPercent: base.breakEvenOccupancyPercent,
  });
  closeTo(breakEven.monthlyResult, 0, 0.01);
});

test('orders pessimistic, base and optimistic scenarios', () => {
  const scenarios = calculateScenarios(DEFAULT_INPUT);
  assert.ok(scenarios.pessimistic.monthlyResult < scenarios.base.monthlyResult);
  assert.ok(scenarios.base.monthlyResult < scenarios.optimistic.monthlyResult);
});

test('projection respects the selected horizon and accumulates cash flow', () => {
  const projection = calculateProjection({ ...DEFAULT_INPUT, horizonYears: 5 });
  assert.equal(projection.length, 5);
  assert.ok(projection.at(-1).cumulative > projection[0].cumulative);
});

test('sensitivity exposes the three main drivers', () => {
  const sensitivity = calculateSensitivity(DEFAULT_INPUT);
  assert.deepEqual(sensitivity.map((item) => item.key), ['occupancy', 'price', 'energyCost']);
});

test('site presets cover the five planned site types with complete inputs', () => {
  assert.deepEqual(Object.keys(SITE_PRESETS), ['condominium', 'commerce', 'highway', 'autoCenter', 'fleet']);
  for (const key of Object.keys(SITE_PRESETS)) {
    const preset = getSitePreset(key);
    assert.ok(preset.label.length > 0);
    assert.deepEqual(Object.keys(preset.input).sort(), Object.keys(DEFAULT_INPUT).sort());
    assert.ok(Number.isFinite(calculateScenario(preset.input).monthlyResult));
  }
});

test('unknown preset returns null and preset input is a copy', () => {
  assert.equal(getSitePreset('unknown'), null);
  const preset = getSitePreset('highway');
  preset.input.chargers = 99;
  assert.equal(getSitePreset('highway').input.chargers, 4);
});
