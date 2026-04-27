import React from 'react';
import { calculateMinimumCumulativeBracketPricing, formatPrice } from '../utils/calculations';

/**
 * Minimum Cumulative Bracket Pricing Component
 * Formula: Weight distributed across brackets from table
 * Sample: (50 x 100) + (35 x 95) = Php 8,325.00
 */
function MinimumCumulativeBracketPricing({ weight, brackets }) {
  const total = weight && brackets ? calculateMinimumCumulativeBracketPricing(weight, brackets) : 0;

  let remaining = weight || 0;
  const breakdown = [];

  if (weight && brackets) {
    for (let bracket of brackets) {
      const bracketSize = bracket.maxWeight - bracket.minWeight + 1;
      const weightInBracket = Math.min(remaining, bracketSize);
      
      if (weightInBracket > 0) {
        breakdown.push({
          description: `${weightInBracket} kg × ${formatPrice(bracket.rate)}`,
          amount: weightInBracket * bracket.rate,
          type: 'bracket'
        });
        remaining -= weightInBracket;
      }
      if (remaining <= 0) break;
    }
  }

  return (
    <div className="pricing-model-result">
      <h3>Minimum Cumulative Bracket Pricing</h3>
      <p className="formula">Weight distributed across brackets from table</p>
      {weight ? (
        <div className="calculation">
          {breakdown.length > 0 && (
            <>
              <p className="breakdown-header">Calculation Breakdown:</p>
              <div className="breakdown">
                {breakdown.map((item, idx) => (
                  <p key={idx} className="breakdown-item">
                    {item.description} = {formatPrice(item.amount)}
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

export default MinimumCumulativeBracketPricing;
