import { describe, expect, test } from 'vitest';
import { calculateAmountExpression } from './calculator';

describe('calculateAmountExpression', () => {
  test.each([
    ['0.1+0.2', '0.30'],
    ['100/3', '33.33'],
    ['(120+80)/2', '100.00'],
    ['2*(3+4)', '14.00'],
    ['-5+10', '5.00'],
    ['0', '0.00'],
    ['1,000+500', '1500.00'],
    ['1.005+0', '1.01'],
    ['2×3+1', '7.00'],
    ['8÷2', '4.00'],
  ])('calculates %s as %s', (expression, amount) => {
    expect(calculateAmountExpression(expression)).toEqual({ ok: true, amount });
  });

  test.each([
    ['1/0', 'calculator.errorDivideByZero'],
    ['1-2', 'calculator.errorNegative'],
    ['9999999.99+0.01', 'calculator.errorTooLarge'],
  ])('reports the expected domain error for %s', (expression, errorCode) => {
    expect(calculateAmountExpression(expression)).toEqual({ ok: false, errorCode });
  });

  test.each(['', '1+', '(1+2', '1+2)', 'abc', '1.2.3', '1++2'])(
    'rejects malformed expression %s',
    (expression) => {
      const result = calculateAmountExpression(expression);
      expect(result.ok).toBe(false);
      if (!result.ok) expect(result.errorCode.length).toBeGreaterThan(0);
    },
  );
});
