import test from 'node:test';
import assert from 'node:assert/strict';
import {
  classifyTemperature,
  classifyConditionIcon,
  interpretCurrentWeather,
  interpretDailyWeather,
} from './weather-interpretation.js';

test('sub-zero temperatures are classified as freezing independently of sky conditions', () => {
  const current = interpretCurrentWeather({ temperature_c: -4, condition: 'Sunny', condition_type: 'CLEAR' });
  assert.equal(current.thermal.category, 'FREEZING');
  assert.equal(current.thermal.label, 'Freezing');
  assert.equal(current.condition_icon, 'sun');
});

test('temperature boundaries are stable and use Celsius', () => {
  assert.equal(classifyTemperature(0).category, 'FREEZING');
  assert.equal(classifyTemperature(0.1).category, 'COLD');
  assert.equal(classifyTemperature(10).category, 'COLD');
  assert.equal(classifyTemperature(10.1).category, 'COOL');
  assert.equal(classifyTemperature(26).category, 'MILD');
  assert.equal(classifyTemperature(26.1).category, 'WARM');
  assert.equal(classifyTemperature(32.1).category, 'HOT');
  assert.equal(classifyTemperature(null).category, 'UNKNOWN');
});

test('condition icons distinguish weather from temperature', () => {
  assert.equal(classifyConditionIcon('THUNDERSTORM', 'Thunderstorm'), 'cloud-lightning');
  assert.equal(classifyConditionIcon('SNOW', 'Snow'), 'cloud-snow');
  assert.equal(classifyConditionIcon('PARTLY_CLOUDY', 'Partly cloudy'), 'cloud-sun');
});

test('daily forecasts classify low and high temperatures separately', () => {
  const day = interpretDailyWeather({ temp_min_c: -4, temp_max_c: 7, condition_text: 'Sunny' });
  assert.equal(day.min_thermal.category, 'FREEZING');
  assert.equal(day.max_thermal.category, 'COLD');
  assert.equal(day.condition_icon, 'sun');
});
