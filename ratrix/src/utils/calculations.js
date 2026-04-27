// Calculation utilities for all pricing models

/**
 * Fixed Bracket Pricing: Actual Weight x Bracket Rate
 * @param {number} weight - Actual weight in kg
 * @param {number} rate - Bracket rate
 * @returns {number} Total price
 */
export const calculateFixedBracketPricing = (weight, rate) => {
  return weight * rate;
};

/**
 * Flat Bracket Pricing: If weight is within bracket range, use the bracket rate
 * @param {number} weight - Actual weight
 * @param {Array} brackets - Array of {minWeight, maxWeight, rate}
 * @returns {number} Total price
 */
export const calculateFlatBracketPricing = (weight, brackets) => {
  if (!brackets || brackets.length === 0) return 0;
  
  for (let bracket of brackets) {
    if (weight >= bracket.minWeight && weight <= bracket.maxWeight) {
      return bracket.rate;
    }
  }
  return 0;
};

/**
 * Cumulative Bracket Pricing: Weight distributed across brackets
 * (weight in bracket1 x rate1) + (weight in bracket2 x rate2) + ...
 * @param {number} weight - Total weight
 * @param {Array} brackets - Array of {minWeight, maxWeight, rate}
 * @returns {number} Total price
 */
export const calculateCumulativeBracketPricing = (weight, brackets) => {
  if (!brackets || brackets.length === 0) return 0;
  
  let remaining = weight;
  let total = 0;
  
  for (let bracket of brackets) {
    const bracketSize = bracket.maxWeight - bracket.minWeight + 1;
    const weightInBracket = Math.min(remaining, bracketSize);
    
    if (weightInBracket > 0) {
      total += weightInBracket * bracket.rate;
      remaining -= weightInBracket;
    }
    
    if (remaining <= 0) break;
  }
  
  return total;
};

/**
 * Minimum Fixed Bracket Pricing: If weight is within min/max range, use base rate; otherwise calculate
 * @param {number} weight - Actual weight
 * @param {number} minWeight - Minimum weight
 * @param {number} maxWeight - Maximum weight
 * @param {number} baseRate - Base rate for minimum
 * @param {number} standardRate - Rate for calculation if outside range
 * @returns {number} Total price
 */
export const calculateMinimumFixedBracketPricing = (weight, minWeight, maxWeight, baseRate, standardRate) => {
  if (weight >= minWeight && weight <= maxWeight) {
    return baseRate;
  }
  return weight * standardRate;
};

/**
 * Minimum Cumulative Bracket Pricing: Base rate + cumulative for remaining brackets
 * BaseRate + (remaining_weight x 2nd_bracket_rate) + (remaining_weight x 3rd_bracket_rate) + ...
 * @param {number} weight - Total weight
 * @param {number} baseRate - Base rate (minimum)
 * @param {number} minWeight - Minimum weight for base rate
 * @param {Array} remainingBrackets - Array of {minWeight, maxWeight, rate} for brackets after first
 * @returns {number} Total price
 */
export const calculateMinimumCumulativeBracketPricing = (weight, baseRate, minWeight, remainingBrackets) => {
  let total = baseRate;
  let remaining = weight - minWeight;
  
  if (remaining <= 0) return baseRate;
  
  for (let bracket of remainingBrackets) {
    const bracketSize = bracket.maxWeight - bracket.minWeight + 1;
    const weightInBracket = Math.min(remaining, bracketSize);
    
    if (weightInBracket > 0) {
      total += weightInBracket * bracket.rate;
      remaining -= weightInBracket;
    }
    
    if (remaining <= 0) break;
  }
  
  return total;
};

/**
 * Excess Bracket Pricing: (base weight x base rate) + (excess weight x excess rate)
 * @param {number} weight - Actual weight
 * @param {number} baseMaxWeight - Maximum weight for base bracket
 * @param {number} baseRate - Rate for base bracket
 * @param {number} excessRate - Rate for excess weight
 * @returns {number} Total price
 */
export const calculateExcessBracketPricing = (weight, baseMaxWeight, baseRate, excessRate) => {
  if (weight <= baseMaxWeight) {
    return weight * baseRate;
  }
  const baseCharge = baseMaxWeight * baseRate;
  const excessWeight = weight - baseMaxWeight;
  const excessCharge = excessWeight * excessRate;
  return baseCharge + excessCharge;
};

/**
 * Minimum Excess Bracket Pricing: Base Rate + (excess weight x excess rate)
 * @param {number} weight - Actual weight
 * @param {number} baseMaxWeight - Maximum weight for base bracket
 * @param {number} baseRate - Flat base rate (minimum)
 * @param {number} excessRate - Rate for excess weight
 * @returns {number} Total price
 */
export const calculateMinimumExcessBracketPricing = (weight, baseMaxWeight, baseRate, excessRate) => {
  if (weight <= baseMaxWeight) {
    return baseRate;
  }
  const excessWeight = weight - baseMaxWeight;
  const excessCharge = excessWeight * excessRate;
  return baseRate + excessCharge;
};

/**
 * Format price to PHP currency
 * @param {number} price - Price to format
 * @returns {string} Formatted price string
 */
export const formatPrice = (price) => {
  if (isNaN(price)) return '₱0.00';
  return '₱' + parseFloat(price).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
};
