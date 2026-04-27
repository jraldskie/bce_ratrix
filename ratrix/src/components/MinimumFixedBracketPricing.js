import React from 'react';
import { calculateMinimumFixedBracketPricing, formatPrice } from '../utils/calculations';

/**
 * Minimum Fixed Bracket Pricing Component
 * Formula: If weight is within min-max range, use base rate, otherwise calculate normally
 * Sample: 45 >= 1 & 45 <= 50 = Php 4,800.00
 */
function MinimumFixedBracketPricing({ weight, minWeight, maxWeight, baseRate, standardRate }) {
  const total = weight ? calculateMinimumFixedBracketPricing(weight, minWeight, maxWeight, baseRate, standardRate) : 0;
  const isWithinRange = weight >= minWeight && weight <= maxWeight;

  return (
    <div className="pricing-model-result">
      <h3>Minimum Fixed Bracket Pricing</h3>
      <p className="formula">If weight within range: Base Rate, otherwise: Weight × Rate</p>
      {weight ? (
        <div className="calculation">
          <p>{weight} kg {isWithinRange ? '>=' : '<'} {minWeight} & {weight} {isWithinRange ? '<=' : '>'} {maxWeight}</p>
          <p className="result">{isWithinRange ? `Base Rate: ${formatPrice(baseRate)}` : `${weight} × ${formatPrice(standardRate)}`} = <strong>{formatPrice(total)}</strong></p>
        </div>
      ) : (
        <p className="placeholder">Enter weight and parameters</p>
      )}
    </div>
  );
}

export default MinimumFixedBracketPricing;
