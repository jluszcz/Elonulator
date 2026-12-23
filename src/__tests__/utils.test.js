import { describe, test, expect } from 'vitest';

import {
    formatCurrency,
    parseFormattedNumber,
    formatNumber,
    formatNumberWithCommas,
    formatPercentage,
    addThousandsSeparators,
} from '../../public/utils.js';

describe('formatCurrency', () => {
    test('formats billions correctly', () => {
        expect(formatCurrency(1000000000)).toBe('$1.00 billion');
        expect(formatCurrency(744000000000)).toBe('$744.00 billion');
        expect(formatCurrency(1500000000)).toBe('$1.50 billion');
    });

    test('formats trillions correctly', () => {
        expect(formatCurrency(1000000000000)).toBe('$1.00 trillion');
        expect(formatCurrency(4157407407407.41)).toBe('$4.16 trillion');
        expect(formatCurrency(-4157407407407.41)).toBe('-$4.16 trillion');
        // There is no larger unit, so the number itself needs separators
        expect(formatCurrency(4157407407407410)).toBe('$4,157.41 trillion');
    });

    test('formats millions correctly', () => {
        expect(formatCurrency(1000000)).toBe('$1.00 million');
        expect(formatCurrency(50000000)).toBe('$50.00 million');
        // Rounding must not cross a unit boundary: 999,999,999 rounds to
        // 1000.00 million, which is a billion.
        expect(formatCurrency(999999999)).toBe('$1.00 billion');
    });

    test('formats amounts under a million as whole dollars with commas', () => {
        expect(formatCurrency(1000)).toBe('$1,000');
        expect(formatCurrency(10583.52)).toBe('$10,584');
        expect(formatCurrency(999999)).toBe('$999,999');
    });

    test('formats small amounts correctly', () => {
        expect(formatCurrency(100)).toBe('$100');
        expect(formatCurrency(50.5)).toBe('$50.50');
        expect(formatCurrency(0.24)).toBe('$0.24');
        expect(formatCurrency(0)).toBe('$0');
    });

    test('describes a nonzero amount that rounds to zero cents', () => {
        expect(formatCurrency(0.005)).toBe('$0.01');
        expect(formatCurrency(0.0049)).toBe('less than a cent');
        expect(formatCurrency(0.00000024)).toBe('less than a cent');
    });

    test('handles negative numbers', () => {
        // The sign belongs outside the dollar sign, not after it.
        expect(formatCurrency(-1000000000)).toBe('-$1.00 billion');
        expect(formatCurrency(-1000000)).toBe('-$1.00 million');
        expect(formatCurrency(-1000)).toBe('-$1,000');
        expect(formatCurrency(-100)).toBe('-$100');
    });

    test('handles boundary values correctly', () => {
        // Either side of where millions round to 1000.00
        expect(formatCurrency(999600000)).toBe('$999.60 million');
        expect(formatCurrency(999994999)).toBe('$999.99 million');
        expect(formatCurrency(999995000)).toBe('$1.00 billion');
        expect(formatCurrency(-999600000)).toBe('-$999.60 million');
        // Exactly at billion threshold
        expect(formatCurrency(1000000000)).toBe('$1.00 billion');

        // Either side of where billions round to 1000.00
        expect(formatCurrency(999990000000)).toBe('$999.99 billion');
        expect(formatCurrency(999994999999)).toBe('$999.99 billion');
        expect(formatCurrency(999995000000)).toBe('$1.00 trillion');

        // Just below million threshold — rounds up into millions
        expect(formatCurrency(999999.4)).toBe('$999,999');
        expect(formatCurrency(999999.5)).toBe('$1.00 million');
        // Exactly at million threshold
        expect(formatCurrency(1000000)).toBe('$1.00 million');

        // Either side of $1,000, where cents drop
        expect(formatCurrency(999)).toBe('$999');
        expect(formatCurrency(999.99)).toBe('$999.99');
        expect(formatCurrency(999.996)).toBe('$1,000');
        expect(formatCurrency(1000.4)).toBe('$1,000');
    });
});

describe('formatNumber', () => {
    test('formats numbers with 2 decimal places', () => {
        expect(formatNumber(1234.5678)).toBe('1,234.57');
        expect(formatNumber(1000000)).toBe('1,000,000.00');
        expect(formatNumber(0.1234)).toBe('0.12');
        expect(formatNumber(0)).toBe('0.00');
    });

    test('keeps significant digits when 2 decimal places would show zero', () => {
        expect(formatNumber(0.005)).toBe('0.01');
        expect(formatNumber(0.00024053)).toBe('0.00024');
    });

    test('adds commas for thousands separator', () => {
        expect(formatNumber(1234567.89)).toBe('1,234,567.89');
        expect(formatNumber(999)).toBe('999.00');
    });
});

describe('formatPercentage', () => {
    test('uses 1 decimal place for ordinary percentages', () => {
        expect(formatPercentage(13.44)).toBe('13.4');
        expect(formatPercentage(100)).toBe('100.0');
        expect(formatPercentage(0.1)).toBe('0.1');
        expect(formatPercentage(0)).toBe('0.0');
    });

    test('uses 2 significant digits for tiny percentages', () => {
        expect(formatPercentage(0.0996)).toBe('0.1');
        expect(formatPercentage(0.0463)).toBe('0.046');
        expect(formatPercentage(1.1136e-7)).toBe('0.00000011');
    });
});

describe('formatNumberWithCommas', () => {
    test('formats numbers without decimal places', () => {
        expect(formatNumberWithCommas(1234567)).toBe('1,234,567');
        expect(formatNumberWithCommas(193000)).toBe('193,000');
        expect(formatNumberWithCommas(744000000000)).toBe('744,000,000,000');
    });

    test('rounds decimal values', () => {
        expect(formatNumberWithCommas(1234.56)).toBe('1,235');
        expect(formatNumberWithCommas(999.4)).toBe('999');
    });

    test('handles decimal inputs at boundaries', () => {
        // Test rounding up at .5
        expect(formatNumberWithCommas(999.5)).toBe('1,000');
        expect(formatNumberWithCommas(1000.5)).toBe('1,001');

        // Test rounding down below .5
        expect(formatNumberWithCommas(999.4)).toBe('999');
        expect(formatNumberWithCommas(1000.4)).toBe('1,000');

        // Test rounding up above .5
        expect(formatNumberWithCommas(999.6)).toBe('1,000');
        expect(formatNumberWithCommas(1000.6)).toBe('1,001');
    });

    test('handles edge cases with decimals', () => {
        expect(formatNumberWithCommas(0.1)).toBe('0');
        expect(formatNumberWithCommas(0.9)).toBe('1');
        expect(formatNumberWithCommas(0.5)).toBe('1');
    });
});

describe('addThousandsSeparators', () => {
    test('inserts commas into integer strings', () => {
        expect(addThousandsSeparators('1234567')).toBe('1,234,567');
        expect(addThousandsSeparators('193000')).toBe('193,000');
        expect(addThousandsSeparators('999')).toBe('999');
    });

    test('preserves decimal portion as typed', () => {
        expect(addThousandsSeparators('1234.5')).toBe('1,234.5');
        expect(addThousandsSeparators('1234.56')).toBe('1,234.56');
    });

    test('preserves a trailing decimal point while typing', () => {
        expect(addThousandsSeparators('1000.')).toBe('1,000.');
    });

    test('preserves text after a stray second decimal point', () => {
        expect(addThousandsSeparators('1.2.3')).toBe('1.2.3');
        expect(addThousandsSeparators('1234.5.6')).toBe('1,234.5.6');
    });

    test('handles empty string', () => {
        expect(addThousandsSeparators('')).toBe('');
    });
});

describe('parseFormattedNumber', () => {
    test('parses a formatted value', () => {
        expect(parseFormattedNumber('1,234.56')).toBe(1234.56);
        expect(parseFormattedNumber('$1,000')).toBe(1000);
    });

    test('rejects a value with a second decimal point', () => {
        // addThousandsSeparators deliberately preserves a stray second dot, so
        // a user can hold "1.2.3" in a field. parseFloat would read 1.2 and the
        // app would calculate confidently on the wrong number.
        expect(parseFormattedNumber('1.2.3')).toBeNaN();
    });

    test('rejects an empty or non-numeric value', () => {
        expect(parseFormattedNumber('')).toBeNaN();
        expect(parseFormattedNumber('abc')).toBeNaN();
    });
});
