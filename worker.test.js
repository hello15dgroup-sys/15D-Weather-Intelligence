import test from 'node:test';
import assert from 'node:assert/strict';
import { normaliseWeather, normaliseDaily } from './worker.js';

test('negative current temperature remains FREEZING while clear sky remains SUNNY', () => {
  const current = normaliseWeather({
    currentTime: '2026-12-27T08:00:00Z',
    weatherCondition: { type: 'CLEAR', description: { text: 'Sunny' } },
    temperature: { degrees: -4, unit: 'CELSIUS' },
    feelsLikeTemperature: { degrees: -7, unit: 'CELSIUS' },
  }, true);

  assert.equal(current.temperature_c, -4);
  assert.equal(current.thermal.category, 'FREEZING');
  assert.equal(current.condition_icon, 'sun');
  assert.equal(current.feels_like_c, -7);
  assert.equal(current.feels_like_thermal.category, 'FREEZING');
});

test('daily minimum, maximum, and feels-like bounds each receive independent thermal profiles', () => {
  const daily = normaliseDaily({
    displayDate: { year: 2026, month: 12, day: 27 },
    minTemperature: { degrees: -4, unit: 'CELSIUS' },
    maxTemperature: { degrees: 27, unit: 'CELSIUS' },
    feelsLikeMinTemperature: { degrees: -6, unit: 'CELSIUS' },
    feelsLikeMaxTemperature: { degrees: 29, unit: 'CELSIUS' },
    daytimeForecast: {
      weatherCondition: { type: 'CLEAR', description: { text: 'Sunny' } },
    },
  });

  assert.equal(daily.temp_min_c, -4);
  assert.equal(daily.min_thermal.category, 'FREEZING');
  assert.equal(daily.temp_max_c, 27);
  assert.equal(daily.max_thermal.category, 'WARM');
  assert.equal(daily.feels_like_min_thermal.category, 'FREEZING');
  assert.equal(daily.feels_like_max_thermal.category, 'WARM');
  assert.equal(daily.condition_icon, 'sun');
});

test('thermal severity boundaries are stable', () => {
  const cases = [
    [-1, 'FREEZING'], [0, 'FREEZING'], [1, 'COLD'], [10, 'COLD'],
    [11, 'COOL'], [18, 'COOL'], [19, 'MILD'], [26, 'MILD'],
    [27, 'WARM'], [32, 'WARM'], [33, 'HOT'],
  ];
  for (const [temperature, expected] of cases) {
    const current = normaliseWeather({
      temperature: { degrees: temperature, unit: 'CELSIUS' },
      weatherCondition: { type: 'CLEAR', description: { text: 'Sunny' } },
    }, true);
    assert.equal(current.thermal.category, expected, `expected ${temperature}°C to be ${expected}`);
    assert.equal(current.condition_icon, 'sun');
  }
});
