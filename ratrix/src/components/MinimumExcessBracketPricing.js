import React from 'react';
import { calculateMinimumExcessBracketPricing, formatPrice } from '../utils/calculations';

/**
 * Minimum Excess Bracket Pricing Component
 * Formula: base rate (minimum) + (excess weight x excess rate)
 */
function MinimumExcessBracketPricing({ weight, brackets, excessRate = 0 }) {
  const total = weight && brackets ? calculateMinimumExcessBracketPricing(weight, brackets, excessRate) : 0;
  const breakdown = [];

  if (weight && brackets && brackets.length >= 1) {
    const baseBracket = brackets[0];
    const baseWeight = baseBracket.maxWeight;
    const baseRate = baseBracket.rate;
    const excessWeightVal = Math.max(0, weight - baseWeight);

    // Base charge (minimum)
    breakdown.push({
      label: 'Base (Minimum)',
      weight: baseWeight,
      rate: baseRate,
      subtotal: baseRate
    });

    // Excess charge
    if (excessWeightVal > 0) {
      breakdown.push({
        label: 'Excess',
        weight: excessWeightVal,
        rate: excessRate,
        subtotal: excessWeightVal * excessRate
      });
    }
  }

  return (
    <div className="pricing-model-result">
      <h3>Minimum Excess Bracket Pricing</h3>
      <p className="formula">base rate (minimum) + (excess weight × excess rate)</p>
      {weight ? (
        <div className="calculation">
          {breakdown.length > 0 && (
            <>
              <p className="breakdown-header">Calculation Breakdown:</p>
              <div className="breakdown">
                {breakdown.map((item, idx) => (
                  <p key={idx} className="breakdown-item">
                    {item.label}: {formatPrice(item.subtotal)}
                  </p>
                ))}
              </div>
              <p className="total">Total: <strong>{formatPrice(total)}</strong></p>
            </>
          )}
        </div>
      ) : (
        <p className="placeholder">Enter weight and configure brackets</p>
      )}
    </div>
  );
}

export default MinimumExcessBracketPricing;
