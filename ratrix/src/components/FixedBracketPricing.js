import React from 'react';
import { calculateFixedBracketPricing, formatPrice } from '../utils/calculations';

/**
 * Fixed Bracket Pricing Component
 * Formula: Actual Weight x Bracket Rate
 * Sample: 85 x 95.00 = Php 8,075.00
 */
function FixedBracketPricing({ weight, rate }) {
  const total = weight && rate ? calculateFixedBracketPricing(weight, rate) : 0;

  return (
    <div className="pricing-model-result">
      <h3>Fixed Bracket Pricing</h3>
      <p className="formula">Actual Weight × Bracket Rate</p>
      {weight && rate ? (
        <div className="calculation">
          <p>{weight} kg × {formatPrice(rate)} = <strong>{formatPrice(total)}</strong></p>
        </div>
      ) : (
        <p className="placeholder">Enter weight and rate</p>
      )}
    </div>
  );
}

export default FixedBracketPricing;
