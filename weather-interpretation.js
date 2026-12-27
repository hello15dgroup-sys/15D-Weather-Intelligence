const finite = (value) => typeof value === 'number' && Number.isFinite(value);

export function classifyTemperature(valueC) {
  if (!finite(valueC)) return { category: 'UNKNOWN', label: 'Unavailable', icon: 'thermometer' };
  if (valueC <= 0) return { category: 'FREEZING', label: 'Freezing', icon: 'thermometer-snowflake' };
  if (valueC <= 10) return { category: 'COLD', label: 'Cold', icon: 'thermometer-snowflake' };
  if (valueC <= 18) return { category: 'COOL', label: 'Cool', icon: 'thermometer' };
  if (valueC <= 26) return { category: 'MILD', label: 'Mild', icon: 'thermometer' };
  if (valueC <= 32) return { category: 'WARM', label: 'Warm', icon: 'thermometer-sun' };
  return { category: 'HOT', label: 'Hot', icon: 'thermometer-sun' };
}

export function classifyConditionIcon(conditionType, conditionText) {
  const value = `${conditionType || ''} ${conditionText || ''}`.toUpperCase();
  if (/THUNDER|LIGHTNING/.test(value)) return 'cloud-lightning';
  if (/SNOW|SLEET|ICE|BLIZZARD/.test(value)) return 'cloud-snow';
  if (/FOG|MIST/.test(value)) return 'cloud-fog';
  if (/DRIZZLE|SPRINKLE/.test(value)) return 'cloud-drizzle';
  if (/RAIN|SHOWER/.test(value)) return 'cloud-rain';
  if (/WIND/.test(value)) return 'wind';
  if (/CLOUD/.test(value) && /PART|MOSTLY|SCATTER/.test(value)) return 'cloud-sun';
  if (/CLOUD/.test(value)) return 'cloud';
  if (/CLEAR|SUNNY|SUN/.test(value)) return 'sun';
  return 'cloud';
}

export function interpretCurrentWeather(row) {
  if (!row) return null;
  return {
    ...row,
    thermal: classifyTemperature(row.temperature_c),
    feels_like_thermal: classifyTemperature(row.feels_like_c),
    condition_icon: classifyConditionIcon(row.condition_type, row.condition),
  };
}

export function interpretDailyWeather(row) {
  if (!row) return row;
  return {
    ...row,
    min_thermal: classifyTemperature(row.temp_min_c),
    max_thermal: classifyTemperature(row.temp_max_c),
    feels_like_min_thermal: classifyTemperature(row.feels_like_min_c),
    feels_like_max_thermal: classifyTemperature(row.feels_like_max_c),
    condition_icon: classifyConditionIcon(null, row.condition_text),
  };
}
