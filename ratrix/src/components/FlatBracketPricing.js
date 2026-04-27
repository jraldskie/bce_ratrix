import React from 'react';
import { calculateFlatBracketPricing, formatPrice } from '../utils/calculations';

/**
 * Flat Bracket Pricing Component
 * Formula: If weight is within bracket range, use bracket rate (flat rate)
 * Sample: 85 >= 51 && 85 <= 100 = Php 9,500.00
 */
function FlatBracketPricing({ weight, brackets }) {
  const total = weight && brackets ? calculateFlatBracketPricing(weight, brackets) : 0;
  const matchingBracket = weight && brackets ? brackets.find(b => weight >= b.minWeight && weight <= b.maxWeight) : null;

  return (
    <div className="pricing-model-result">
      <h3>Flat Bracket Pricing</h3>
      <p className="formula">Fixed rate if weight falls within bracket range</p>
      {weight ? (
        <div className="calculation">
          {matchingBracket ? (
            <p>{weight} kg is in range [{matchingBracket.minWeight}-{matchingBracket.maxWeight}] = <strong>{formatPrice(total)}</strong></p>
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

export default FlatBracketPricing;
