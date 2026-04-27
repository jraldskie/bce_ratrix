import React from 'react';
import { calculateMinimumCumulativeBracketPricing, formatPrice } from '../utils/calculations';

/**
 * Minimum Cumulative Bracket Pricing Component
 * Formula: Base Rate + (weight2 x rate2) + (weight3 x rate3) + ...
 * Sample: 4,800 + (35 x 95) + (0 x 90) + (0 x 85) = Php 8,125.00
 */
function MinimumCumulativeBracketPricing({ weight, baseRate, minWeight, remainingBrackets }) {
  const total = weight ? calculateMinimumCumulativeBracketPricing(weight, baseRate, minWeight, remainingBrackets || []) : 0;

  let remaining = Math.max((weight || 0) - (minWeight || 0), 0);
  const breakdown = [];

  // Add base rate
  breakdown.push({
    description: `Base Rate (${minWeight} kg)`,
    amount: baseRate,
    type: 'base'
  });

  // Add remaining brackets
  if (weight && remainingBrackets) {
    for (let bracket of remainingBrackets) {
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
      <p className="formula">Base Rate + Cumulative weight from remaining brackets</p>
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
        <p className="placeholder">Enter weight and parameters</p>
      )}
    </div>
  );
}

export default MinimumCumulativeBracketPricing;
