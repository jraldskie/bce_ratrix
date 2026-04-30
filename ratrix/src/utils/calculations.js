// Calculation utilities for all pricing models

const toNumber = (value) => (value === '' || value == null ? 0 : Number(value) || 0);

const findBracketForWeight = (weight, brackets, shouldRoundUp = false) => {
  const directMatch = brackets.find(
    (bracket) => weight >= bracket.minWeight && weight <= bracket.maxWeight
  );

  if (directMatch) {
    return directMatch;
  }

  if (!shouldRoundUp) {
    return null;
  }

  // Decimal values can sit between integer bracket boundaries (e.g. 50.99).
  const roundedUpWeight = Math.ceil(weight);
  return brackets.find(
    (bracket) => roundedUpWeight >= bracket.minWeight && roundedUpWeight <= bracket.maxWeight
  );
};

/**
 * Fixed Bracket Pricing: Actual Weight x Bracket Rate
 * @param {number} weight - Actual weight in kg
 * @param {number} rate - Bracket rate
 * @returns {number} Total price
 */
export const calculateFixedBracketPricing = (weight, rate) => {
  return toNumber(weight) * toNumber(rate);
};

/**
 * Flat Bracket Pricing: If weight is within bracket range, use the flat rate for that bracket
 * @param {number} weight - Actual weight
 * @param {Array} brackets - Array of {minWeight, maxWeight, flatRate}
 * @returns {number} Total price (fixed rate for bracket, not per-kilo)
 */
export const calculateFlatBracketPricing = (weight, brackets, shouldRoundUp = false) => {
  if (!brackets || brackets.length === 0) return 0;

  const bracket = findBracketForWeight(weight, brackets, shouldRoundUp);
  return bracket ? toNumber(bracket.flatRate ?? bracket.rate) : 0;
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

  let remaining = toNumber(weight);
  let total = 0;
  
  for (let bracket of brackets) {
    const bracketSize = toNumber(bracket.maxWeight) - toNumber(bracket.minWeight) + 1;
    const weightInBracket = Math.min(remaining, bracketSize);
    
    if (weightInBracket > 0) {
      total += weightInBracket * toNumber(bracket.rate);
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
export const calculateMinimumFixedBracketPricing = (weight, brackets, shouldRoundUp = false) => {
  if (!brackets || brackets.length === 0) return 0;

  const bracket = findBracketForWeight(weight, brackets, shouldRoundUp);
  return bracket ? toNumber(bracket.baseRate ?? bracket.rate) : 0;
};

/**
 * Minimum Cumulative Bracket Pricing: Base rate for first bracket + distributed for remaining weight
 * @param {number} weight - Total weight
 * @param {Array} brackets - Array of {minWeight, maxWeight, baseRate, rate}
 * @returns {number} Total price
 */
export const calculateMinimumCumulativeBracketPricing = (weight, brackets) => {
  if (!brackets || brackets.length === 0) return 0;
  
  let remaining = toNumber(weight);
  let total = 0;
  
  for (let i = 0; i < brackets.length; i++) {
    const bracket = brackets[i];
    if (remaining <= 0) break;
    
    const bracketSize = toNumber(bracket.maxWeight) - toNumber(bracket.minWeight) + 1;
    const weightInBracket = Math.min(remaining, bracketSize);
    
    if (i === 0) {
      // First bracket: use baseRate (minimum charge)
      total += toNumber(bracket.baseRate ?? bracket.rate);
    } else {
      // Other brackets: use per-kilo rate
      if (weightInBracket > 0) {
        total += weightInBracket * toNumber(bracket.rate);
      }
    }
    
    remaining -= weightInBracket;
  }
  
  return total;
};

/**
 * Excess Bracket Pricing: Base weight at base rate + excess weight at excess rate
 * Formula: (base weight x base rate) + (excess weight x excess rate)
 * Example: (50 x 100) + (35 x 95) = 8,325
 * @param {number} weight - Total actual weight
 * @param {Array} brackets - Array of {minWeight, maxWeight, rate}. First bracket defines base weight.
 * @param {number} excessRate - Rate for weight exceeding the base bracket
 * @returns {number} Total price
 */
export const calculateExcessBracketPricing = (weight, brackets, excessRate = 0) => {
  if (!brackets || brackets.length === 0) return 0;
  
  // First bracket defines the base weight and base rate
  const baseBracket = brackets[0];
  const baseWeight = toNumber(baseBracket.maxWeight);
  const baseRate = toNumber(baseBracket.rate);
  
  // Calculate base charge
  const baseCharge = baseWeight * baseRate;
  
  // Calculate excess weight and charge
  const excessWeight = Math.max(0, toNumber(weight) - baseWeight);
  const excessCharge = excessWeight * toNumber(excessRate);
  
  return baseCharge + excessCharge;
};

/**
 * Minimum Excess Bracket Pricing: Base rate (minimum) + excess weight at excess rate
 * Formula: base rate + (excess weight x excess rate)
 * @param {number} weight - Actual weight
 * @param {Array} brackets - Array of {minWeight, maxWeight, rate}. First bracket defines base.
 * @param {number} excessRate - Rate for weight exceeding the base bracket
 * @returns {number} Total price
 */
export const calculateMinimumExcessBracketPricing = (weight, brackets, excessRate = 0) => {
  if (!brackets || brackets.length === 0) return 0;
  
  // First bracket defines the base weight and base rate (minimum charge)
  const baseBracket = brackets[0];
  const baseWeight = toNumber(baseBracket.maxWeight);
  const baseRate = toNumber(baseBracket.rate);
  
  // Minimum charge for base bracket
  const baseCharge = baseRate;
  
  // Calculate excess weight and charge
  const excessWeight = Math.max(0, toNumber(weight) - baseWeight);
  const excessCharge = excessWeight * toNumber(excessRate);
  
  return baseCharge + excessCharge;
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
