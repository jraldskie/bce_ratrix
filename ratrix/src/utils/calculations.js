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
 * Flat Bracket Pricing: If weight is within bracket range, use the flat rate for that bracket
 * @param {number} weight - Actual weight
 * @param {Array} brackets - Array of {minWeight, maxWeight, flatRate}
 * @returns {number} Total price (fixed rate for bracket, not per-kilo)
 */
export const calculateFlatBracketPricing = (weight, brackets) => {
  if (!brackets || brackets.length === 0) return 0;
  
  for (let bracket of brackets) {
    if (weight >= bracket.minWeight && weight <= bracket.maxWeight) {
      return bracket.flatRate || bracket.rate;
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
 * Minimum Fixed Bracket Pricing: If weight is in bracket, return base rate (minimum charge)
 * @param {number} weight - Actual weight
 * @param {Array} brackets - Array of {minWeight, maxWeight, baseRate, rate}
 * @returns {number} Total price (fixed minimum for bracket, regardless of actual weight)
 */
export const calculateMinimumFixedBracketPricing = (weight, brackets) => {
  if (!brackets || brackets.length === 0) return 0;
  
  for (let bracket of brackets) {
    if (weight >= bracket.minWeight && weight <= bracket.maxWeight) {
      return bracket.baseRate || bracket.rate;
    }
  }
  return 0;
};

/**
 * Minimum Cumulative Bracket Pricing: Base rate for first bracket + distributed for remaining weight
 * @param {number} weight - Total weight
 * @param {Array} brackets - Array of {minWeight, maxWeight, baseRate, rate}
 * @returns {number} Total price
 */
export const calculateMinimumCumulativeBracketPricing = (weight, brackets) => {
  if (!brackets || brackets.length === 0) return 0;
  
  let remaining = weight;
  let total = 0;
  
  for (let i = 0; i < brackets.length; i++) {
    const bracket = brackets[i];
    if (remaining <= 0) break;
    
    const bracketSize = bracket.maxWeight - bracket.minWeight + 1;
    const weightInBracket = Math.min(remaining, bracketSize);
    
    if (i === 0) {
      // First bracket: use baseRate (minimum charge)
      total += bracket.baseRate || bracket.rate;
    } else {
      // Other brackets: use per-kilo rate
      if (weightInBracket > 0) {
        total += weightInBracket * bracket.rate;
      }
    }
    
    remaining -= weightInBracket;
  }
  
  return total;
};

/**
 * Excess Bracket Pricing: Weight distributed across brackets from table
 * (weight in bracket1 x rate1) + (weight in bracket2 x rate2) + ...
 * @param {number} weight - Actual weight
 * @param {Array} brackets - Array of {minWeight, maxWeight, rate}
 * @returns {number} Total price
 */
export const calculateExcessBracketPricing = (weight, brackets) => {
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
 * Minimum Excess Bracket Pricing: Base rate for first bracket + excess weight distribution
 * @param {number} weight - Actual weight
 * @param {Array} brackets - Array of {minWeight, maxWeight, baseRate, rate}
 * @returns {number} Total price
 */
export const calculateMinimumExcessBracketPricing = (weight, brackets) => {
  if (!brackets || brackets.length === 0) return 0;
  
  let remaining = weight;
  let total = 0;
  
  for (let i = 0; i < brackets.length; i++) {
    const bracket = brackets[i];
    if (remaining <= 0) break;
    
    const bracketSize = bracket.maxWeight - bracket.minWeight + 1;
    const weightInBracket = Math.min(remaining, bracketSize);
    
    if (i === 0) {
      // First bracket: use baseRate (minimum charge)
      total += bracket.baseRate || bracket.rate;
    } else {
      // Other brackets: use per-kilo rate
      if (weightInBracket > 0) {
        total += weightInBracket * bracket.rate;
      }
    }
    
    remaining -= weightInBracket;
  }
  
  return total;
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
