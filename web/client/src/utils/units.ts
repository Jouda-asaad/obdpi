/**
 * Unit standardization utility for OBD-II data
 * Converts units to common/standard formats and provides friendly labels
 */

// Common unit abbreviations and their standard display formats
const UNIT_MAPPINGS: Record<string, string> = {
    // Temperature
    'degree_Celsius': '°C',
    'celsius': '°C',
    'degC': '°C',
    'degree C': '°C',
    'degree_Fahrenheit': '°F',
    'fahrenheit': '°F',
    'degF': '°F',

    // Speed
    'kilometer_per_hour': 'km/h',
    'kph': 'km/h',
    'kmh': 'km/h',
    'mile_per_hour': 'mph',

    // Pressure
    'kilopascal': 'kPa',
    'kpa': 'kPa',
    'pascal': 'Pa',
    'bar': 'bar',
    'psi': 'PSI',
    'pound_per_square_inch': 'PSI',

    // RPM
    'revolutions_per_minute': 'RPM',
    'rpm': 'RPM',
    'rev/min': 'RPM',

    // Voltage
    'volt': 'V',
    'volts': 'V',

    // Current
    'ampere': 'A',
    'amps': 'A',
    'milliampere': 'mA',

    // Time
    'second': 's',
    'seconds': 's',
    'minute': 'min',
    'minutes': 'min',
    'hour': 'h',
    'hours': 'h',

    // Distance
    'kilometer': 'km',
    'km': 'km',
    'mile': 'mi',
    'meter': 'm',

    // Flow
    'gram_per_second': 'g/s',
    'grams_per_second': 'g/s',
    'liter_per_hour': 'L/h',
    'liters_per_hour': 'L/h',

    // Percentage
    'percent': '%',
    '%': '%',

    // Ratio
    'ratio': ':1',

    // Angle
    'degree': '°',
    'degrees': '°',

    // Count (no unit)
    'count': '',
    'none': '',
    'dimensionless': '',
};

/**
 * Normalize and standardize a unit string to a common format
 * @param unit - The raw unit string from OBD response
 * @returns Standardized unit string for display
 */
export function normalizeUnit(unit: string | undefined | null): string {
    if (!unit) return '';

    // Check for exact match first
    const exactMatch = UNIT_MAPPINGS[unit];
    if (exactMatch !== undefined) return exactMatch;

    // Check case-insensitive
    const lowerUnit = unit.toLowerCase().trim();
    const lowerMatch = UNIT_MAPPINGS[lowerUnit];
    if (lowerMatch !== undefined) return lowerMatch;

    // Check if unit contains known patterns
    for (const [pattern, standardized] of Object.entries(UNIT_MAPPINGS)) {
        if (lowerUnit.includes(pattern.toLowerCase())) {
            return standardized;
        }
    }

    // Return original if no match found
    return unit;
}

/**
 * Format a numeric value with appropriate precision based on magnitude
 * @param value - The numeric value
 * @param unit - The unit (used to determine precision)
 * @returns Formatted value string
 */
export function formatValue(value: number | string, unit?: string): string {
    if (typeof value !== 'number') return String(value);

    const normalizedUnit = normalizeUnit(unit);

    // Integer units (no decimals needed)
    if (['RPM', '%'].includes(normalizedUnit)) {
        return Math.round(value).toString();
    }

    // High precision units
    if (['V', 'A'].includes(normalizedUnit)) {
        return value.toFixed(2);
    }

    // Standard precision
    if (Math.abs(value) >= 100) {
        return value.toFixed(0);
    } else if (Math.abs(value) >= 10) {
        return value.toFixed(1);
    } else {
        return value.toFixed(2);
    }
}

/**
 * Get a user-friendly command name from OBD command description
 * @param desc - The command description
 * @returns Shortened, user-friendly name
 */
export function getShortName(desc: string | undefined): string {
    if (!desc) return 'Unknown';

    // Replace common patterns for shorter display
    return desc
        .replace('Calculated ', '')
        .replace('Engine ', '')
        .replace('detected by OBD-II adapter', '')
        .replace('Air Flow Rate', 'MAF')
        .replace('Intake Air Temperature', 'Intake Temp')
        .replace('Coolant Temperature', 'Coolant')
        .replace('Manifold Absolute Pressure', 'MAP')
        .replace('Throttle Position', 'Throttle')
        .replace('Fuel Pressure', 'Fuel Press.')
        .trim();
}
