import React from 'react';
import { calculateCumulativeBracketPricing, formatPrice } from '../utils/calculations';

/**
 * Cumulative Bracket Pricing Component
 * Formula: (weight1 x rate1) + (weight2 x rate2) + (weight3 x rate3) + ...
 * Sample: (50 x 100) + (35 x 95) + (0 x 90) + (0 x 85) = Php 8,325.00
 */
function CumulativeBracketPricing({ weight, brackets }) {
  const total = weight && brackets ? calculateCumulativeBracketPricing(weight, brackets) : 0;

  let remaining = weight || 0;
  const breakdown = [];
  let index = 0;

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
      } else {
        breakdown.push({
          weight: 0,
          rate: bracket.rate,
          subtotal: 0,
          bracket: `${bracket.minWeight}-${bracket.maxWeight}`
        });
      }
      index++;
      if (remaining <= 0) break;
    }
  }

  return (
    <div className="pricing-model-result">
      <h3>Cumulative Bracket Pricing</h3>
      <p className="formula">Weight distributed across brackets and summed</p>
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

export default CumulativeBracketPricing;
