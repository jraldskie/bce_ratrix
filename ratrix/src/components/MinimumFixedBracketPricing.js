import React from 'react';
import { calculateMinimumFixedBracketPricing, formatPrice } from '../utils/calculations';

/**
 * Minimum Fixed Bracket Pricing Component
 * Formula: Weight × Rate from matching bracket in table
 * Sample: 45 × 100 = Php 4,500.00
 */
function MinimumFixedBracketPricing({ weight, brackets }) {
  const total = weight && brackets ? calculateMinimumFixedBracketPricing(weight, brackets) : 0;
  const matchingBracket = weight && brackets ? brackets.find(b => weight >= b.minWeight && weight <= b.maxWeight) : null;

  return (
    <div className="pricing-model-result">
      <h3>Minimum Fixed Bracket Pricing</h3>
      <p className="formula">Weight × Rate from table</p>
      {weight ? (
        <div className="calculation">
          {matchingBracket ? (
            <p>{weight} kg × {formatPrice(matchingBracket.rate)} = <strong>{formatPrice(total)}</strong></p>
          ) : (
            <p className="error">Weight {weight} kg does not fit any bracket</p>
          )}
        </div>
      ) : (
        <p className="placeholder">Enter weight and configure brackets</p>
      )}
    </div>
  );
}

export default MinimumFixedBracketPricing;
