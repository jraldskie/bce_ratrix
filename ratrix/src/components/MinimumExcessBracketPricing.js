import React from 'react';
import { calculateMinimumExcessBracketPricing, formatPrice } from '../utils/calculations';

/**
 * Minimum Excess Bracket Pricing Component
 * Formula: Weight distributed across brackets from table
 * (weight in bracket1 x rate1) + (weight in bracket2 x rate2) + ...
 */
function MinimumExcessBracketPricing({ weight, brackets }) {
  const total = weight && brackets ? calculateMinimumExcessBracketPricing(weight, brackets) : 0;

  let remaining = weight || 0;
  const breakdown = [];

  if (weight && brackets) {
    for (let bracket of brackets) {
      const bracketSize = bracket.maxWeight - bracket.minWeight + 1;
      const weightInBracket = Math.min(remaining, bracketSize);
      
      if (weightInBracket > 0) {
        breakdown.push({
          weight: weightInBracket,
          rate: bracket.rate,
          subtotal: weightInBracket * bracket.rate,
          bracket: `${bracket.minWeight}-${bracket.maxWeight}`
        });
        remaining -= weightInBracket;
      }
      if (remaining <= 0) break;
    }
  }

  return (
    <div className="pricing-model-result">
      <h3>Minimum Excess Bracket Pricing</h3>
      <p className="formula">Weight distributed across brackets from table</p>
      {weight ? (
        <div className="calculation">
          {breakdown.length > 0 && (
            <>
              <p className="breakdown-header">Calculation Breakdown:</p>
              <div className="breakdown">
                {breakdown.map((item, idx) => (
                  <p key={idx} className="breakdown-item">
                    ({item.weight} × {formatPrice(item.rate)}) = {formatPrice(item.subtotal)}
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
