/**
 * Formatting utility functions for the Elonulator application
 * Note: Calculation functions are in calc.js
 */

// Two significant digits, for values too small for a fixed number of decimals
const smallNumberFormat = new Intl.NumberFormat('en-US', { maximumSignificantDigits: 2 });

// Whether a nonzero amount would display as 0.00 at two decimal places
function isUnderOneCent(amount) {
    return amount !== 0 && Math.abs(amount) < 0.005;
}

/**
 * Format a number as currency: with a unit from a million up, in plain dollars
 * below that, with cents only on amounts under $1,000 that have them
 * @param {number} amount - The amount to format
 * @returns {string} Formatted currency string
 */
export function formatCurrency(amount) {
    if (isUnderOneCent(amount)) {
        return 'less than a cent';
    }

    const absAmount = Math.abs(amount);
    const sign = amount < 0 ? '-' : '';

    // Every threshold applies to the *rounded* display value, so nothing rounds
    // across a unit boundary: 999,999,999 formats as "$1.00 billion" rather
    // than "$1000.00 million", and 999,999.5 as "$1.00 million" rather than
    // "$1,000,000". Billions and millions display two decimals, so the checks
    // for the unit above them count in hundredths: 100,000 of those is 1000.00.
    if (Math.round(absAmount / 10000000) >= 100000) {
        return `${sign}$${formatNumber(absAmount / 1000000000000)} trillion`;
    }
    if (Math.round(absAmount / 10000) >= 100000) {
        return `${sign}$${(absAmount / 1000000000).toFixed(2)} billion`;
    }
    if (Math.round(absAmount) >= 1000000) {
        return `${sign}$${(absAmount / 1000000).toFixed(2)} million`;
    }

    const roundedToCents = Math.round(absAmount * 100) / 100;
    if (roundedToCents < 1000 && !Number.isInteger(roundedToCents)) {
        return `${sign}$${roundedToCents.toFixed(2)}`;
    }
    return `${sign}$${formatNumberWithCommas(absAmount)}`;
}

/**
 * Format a percentage with 1 decimal place, or 2 significant digits when it is
 * too small for that to say anything
 * @param {number} percentage - The percentage to format (10 means 10%)
 * @returns {string} Formatted percentage, without the percent sign
 */
export function formatPercentage(percentage) {
    if (percentage > 0 && percentage < 0.1) {
        return smallNumberFormat.format(percentage);
    }
    return percentage.toFixed(1);
}

/**
 * Format a number with commas as thousands separator and 2 decimal places, or
 * 2 significant digits when it would otherwise display as 0.00
 * @param {number} num - The number to format
 * @returns {string} Formatted number string
 */
export function formatNumber(num) {
    if (isUnderOneCent(num)) {
        return smallNumberFormat.format(num);
    }
    return new Intl.NumberFormat('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    }).format(num);
}

/**
 * Format a number with commas as thousands separator (no decimal places)
 * @param {number} num - The number to format
 * @returns {string} Formatted number string
 */
export function formatNumberWithCommas(num) {
    return new Intl.NumberFormat('en-US', {
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    }).format(num);
}

/**
 * Insert commas as thousands separators into a numeric string, preserving
 * any decimal portion as typed (e.g. "1234.5" -> "1,234.5", "1000." -> "1,000.")
 * @param {string} value - Numeric string containing only digits and dots
 * @returns {string} The value with commas inserted into the integer part
 */
export function addThousandsSeparators(value) {
    const [integerPart, ...decimalParts] = value.split('.');
    const withCommas = integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return decimalParts.length === 0 ? withCommas : `${withCommas}.${decimalParts.join('.')}`;
}

/**
 * Parse a formatted input value ("1,000,000") into a number.
 *
 * Returns NaN for malformed input rather than truncating it. `parseFloat` reads
 * "1.2.3" as 1.2, and `addThousandsSeparators` deliberately preserves a stray
 * second decimal point while typing — so without this check the app calculates
 * confidently on a number the user never entered.
 * @param {string} value - The raw input value
 * @returns {number} The parsed number, or NaN if the value is not a valid number
 */
export function parseFormattedNumber(value) {
    const cleaned = String(value ?? '').replace(/[^0-9.]/g, '');
    if (cleaned === '' || (cleaned.match(/\./g) || []).length > 1) {
        return NaN;
    }
    return parseFloat(cleaned);
}
