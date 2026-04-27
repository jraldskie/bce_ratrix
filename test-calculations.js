// Test file to verify calculations with sample data
const {
  calculateFixedBracketPricing,
  calculateFlatBracketPricing,
  calculateCumulativeBracketPricing,
  calculateMinimumFixedBracketPricing,
  calculateMinimumCumulativeBracketPricing,
  calculateExcessBracketPricing,
  calculateMinimumExcessBracketPricing,
  formatPrice,
} = require('./ratrix/src/utils/calculations');

// Test data
const weight = 85;
const weight45 = 45;
const brackets = [
  { id: 1, minWeight: 1, maxWeight: 50, rate: 100 },
  { id: 2, minWeight: 51, maxWeight: 100, rate: 95 },
  { id: 3, minWeight: 101, maxWeight: 150, rate: 90 },
  { id: 4, minWeight: 151, maxWeight: 500, rate: 85 },
];

console.log('=== PRICING CALCULATIONS TEST ===\n');
console.log('Weight: 85kg');
console.log('Brackets: [1-50]@100, [51-100]@95, [101-150]@90, [151-500]@85\n');

console.log('1. Fixed Bracket Pricing');
console.log('   Formula: 85 × 95');
const fixed = calculateFixedBracketPricing(85, brackets[1].rate);
console.log('   Result:', formatPrice(fixed));
console.log('   Expected: ₱8,075.00');
console.log('   Status:', fixed === 8075 ? '✓ CORRECT' : '✗ WRONG\n');

console.log('\n2. Flat Bracket Pricing');
console.log('   Formula: IF 85 in [51-100], return rate');
const flat = calculateFlatBracketPricing(85, brackets);
console.log('   Result:', formatPrice(flat));
console.log('   Expected: ₱9,500.00 (sample shows different rate?)');
console.log('   Note: Your bracket shows 95, but sample shows 9,500\n');

console.log('3. Cumulative Bracket Pricing');
console.log('   Formula: (50×100) + (35×95) + 0 + 0');
const cumulative = calculateCumulativeBracketPricing(85, brackets);
console.log('   Result:', formatPrice(cumulative));
console.log('   Expected: ₱8,325.00');
console.log('   Status:', cumulative === 8325 ? '✓ CORRECT' : '✗ WRONG\n');

console.log('\n4. Minimum Fixed Bracket Pricing (weight=45)');
console.log('   Formula: 45 × 100 (from bracket [1-50])');
const minFixed = calculateMinimumFixedBracketPricing(45, brackets);
console.log('   Result:', formatPrice(minFixed));
console.log('   Expected: ₱4,800.00');
console.log('   Status:', minFixed === 4800 ? '✓ CORRECT' : '✗ WRONG (Got ' + minFixed + ')\n');

console.log('\n5. Minimum Cumulative Bracket Pricing (weight=85)');
console.log('   Current Formula: (50×100) + (35×95) + 0 + 0');
const minCumulative = calculateMinimumCumulativeBracketPricing(85, brackets);
console.log('   Current Result:', formatPrice(minCumulative));
console.log('   Expected: ₱8,125.00');
console.log('   Expected Formula: (4,800) + (35×95) + 0 + 0');
console.log('   Status:', minCumulative === 8125 ? '✓ CORRECT' : '✗ WRONG (Got ' + minCumulative + ')\n');

console.log('\n6. Excess Bracket Pricing (weight=85)');
console.log('   Formula: (50×100) + (35×95) + 0 + 0');
const excess = calculateExcessBracketPricing(85, brackets);
console.log('   Result:', formatPrice(excess));
console.log('   Expected: ₱8,325.00');
console.log('   Status:', excess === 8325 ? '✓ CORRECT' : '✗ WRONG (Got ' + excess + ')\n');

console.log('\n7. Minimum Excess Bracket Pricing (weight=85)');
console.log('   Current Formula: (50×100) + (35×95) + 0 + 0');
const minExcess = calculateMinimumExcessBracketPricing(85, brackets);
console.log('   Current Result:', formatPrice(minExcess));
console.log('   Expected: ₱8,125.00');
console.log('   Expected Formula: 4,800 + (35×95) + 0 + 0');
console.log('   Status:', minExcess === 8125 ? '✓ CORRECT' : '✗ WRONG (Got ' + minExcess + ')\n');

console.log('\n=== SUMMARY ===');
console.log('Issues Found:');
console.log('- MinimumFixedBracketPricing: 45kg should be ₱4,800 not ₱4,500');
console.log('- MinimumCumulativeBracketPricing: Should be ₱8,125 not ₱8,325');
console.log('- MinimumExcessBracketPricing: Should be ₱8,125 not ₱8,325');
console.log('\nThe "Minimum" models appear to need a fixed BASE RATE of ₱4,800');
console.log('instead of calculating: 50kg × 100 = ₱5,000');
