import React from 'react';
import { calculateExcessBracketPricing, formatPrice } from '../utils/calculations';

/**
 * Excess Bracket Pricing Component
 * Formula: (base weight x base rate) + (excess weight x excess rate)
 * Example: (50 x 100) + (35 x 95) = 8,325
 */
function ExcessBracketPricing({ weight, brackets, excessRate = 0 }) {
  const total = weight && brackets ? calculateExcessBracketPricing(weight, brackets, excessRate) : 0;
  const breakdown = [];

  if (weight && brackets && brackets.length >= 1) {
    const baseBracket = brackets[0];
    const baseWeight = baseBracket.maxWeight;
    const baseRate = baseBracket.rate;
    const excessWeightVal = Math.max(0, weight - baseWeight);

    // Base charge
    breakdown.push({
      label: 'Base',
      weight: baseWeight,
      rate: baseRate,
      subtotal: baseWeight * baseRate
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
      <h3>Excess Bracket Pricing</h3>
      <p className="formula">(base weight × base rate) + (excess weight × excess rate)</p>
      {weight ? (
        <div className="calculation">
          {breakdown.length > 0 && (
            <>
              <p className="breakdown-header">Calculation Breakdown:</p>
              <div className="breakdown">
                {breakdown.map((item, idx) => (
                  <p key={idx} className="breakdown-item">
                    {item.label}: ({item.weight} × {formatPrice(item.rate)}) = {formatPrice(item.subtotal)}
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

export default ExcessBracketPricing;
