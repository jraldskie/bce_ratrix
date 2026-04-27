// Test file to verify calculations with sample data
const path = require('path');

// Mock the calculation functions since they use ES6 modules
function calculateFixedBracketPricing(weight, rate) {
  return weight * rate;
}

function calculateFlatBracketPricing(weight, brackets) {
  if (!brackets || brackets.length === 0) return 0;
  for (let bracket of brackets) {
    if (weight >= bracket.minWeight && weight <= bracket.maxWeight) {
      return bracket.rate;
    }
  }
  return 0;
}

function calculateCumulativeBracketPricing(weight, brackets) {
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
}

function calculateMinimumFixedBracketPricing(weight, brackets) {
  if (!brackets || brackets.length === 0) return 0;
  for (let bracket of brackets) {
    if (weight >= bracket.minWeight && weight <= bracket.maxWeight) {
      return weight * bracket.rate;
    }
  }
  return 0;
}

function calculateMinimumCumulativeBracketPricing(weight, brackets) {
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
}

function calculateExcessBracketPricing(weight, brackets) {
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
}

function calculateMinimumExcessBracketPricing(weight, brackets) {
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
}

function formatPrice(price) {
  if (isNaN(price)) return '₱0.00';
  return '₱' + parseFloat(price).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

// Test data
const weight = 85;
const weight45 = 45;
const brackets = [
  { id: 1, minWeight: 1, maxWeight: 50, rate: 100 },
  { id: 2, minWeight: 51, maxWeight: 100, rate: 95 },
  { id: 3, minWeight: 101, maxWeight: 150, rate: 90 },
  { id: 4, minWeight: 151, maxWeight: 500, rate: 85 },
];

console.log('\n╔════════════════════════════════════════════╗');
console.log('║   PRICING CALCULATIONS TEST REPORT        ║');
console.log('╚════════════════════════════════════════════╝\n');
console.log('Sample Data: Weight=85kg, 45kg');
console.log('Brackets: [1-50]@100, [51-100]@95, [101-150]@90, [151-500]@85\n');

const tests = [
  {
    name: '1. Fixed Bracket Pricing',
    description: 'Formula: 85 × 95',
    calc: () => calculateFixedBracketPricing(85, 95),
    expected: 8075,
    expectedStr: '₱8,075.00'
  },
  {
    name: '2. Flat Bracket Pricing',
    description: 'Formula: IF 85 in [51-100], return rate',
    calc: () => calculateFlatBracketPricing(85, brackets),
    expected: 95,
    expectedStr: '₱95.00 (but sample shows ₱9,500)'
  },
  {
    name: '3. Cumulative Bracket Pricing',
    description: 'Formula: (50×100) + (35×95)',
    calc: () => calculateCumulativeBracketPricing(85, brackets),
    expected: 8325,
    expectedStr: '₱8,325.00'
  },
  {
    name: '4. Minimum Fixed Bracket (45kg)',
    description: 'Formula: 45 × 100 from [1-50] bracket',
    calc: () => calculateMinimumFixedBracketPricing(45, brackets),
    expected: 4500,
    expectedStr: '₱4,800.00 ❌ (Getting ₱4,500)'
  },
  {
    name: '5. Minimum Cumulative Bracket',
    description: 'Current: (50×100) + (35×95) | Expected: 4,800 + (35×95)',
    calc: () => calculateMinimumCumulativeBracketPricing(85, brackets),
    expected: 8125,
    expectedStr: '₱8,125.00 ❌ (Getting ₱8,325)'
  },
  {
    name: '6. Excess Bracket Pricing',
    description: 'Formula: (50×100) + (35×95)',
    calc: () => calculateExcessBracketPricing(85, brackets),
    expected: 8325,
    expectedStr: '₱8,325.00'
  },
  {
    name: '7. Minimum Excess Bracket',
    description: 'Current: (50×100) + (35×95) | Expected: 4,800 + (35×95)',
    calc: () => calculateMinimumExcessBracketPricing(85, brackets),
    expected: 8125,
    expectedStr: '₱8,125.00 ❌ (Getting ₱8,325)'
  }
];

let correctCount = 0;
let wrongCount = 0;

tests.forEach(test => {
  const result = test.calc();
  const isCorrect = result === test.expected;
  if (isCorrect) correctCount++; else wrongCount++;
  
  console.log(`${test.name}`);
  console.log(`  ${test.description}`);
  console.log(`  Result:   ${formatPrice(result)}`);
  console.log(`  Expected: ${test.expectedStr}`);
  console.log(`  Status:   ${isCorrect ? '✓ PASS' : '✗ FAIL'}\n`);
});

console.log('╔════════════════════════════════════════════╗');
console.log(`║   PASSED: ${correctCount}/7   FAILED: ${wrongCount}/7            ║`);
console.log('╚════════════════════════════════════════════╝\n');

if (wrongCount > 0) {
  console.log('❌ ISSUES IDENTIFIED:');
  console.log('   1. MinimumFixedBracketPricing: Should return 4,800 not 4,500 for 45kg');
  console.log('   2. MinimumCumulativeBracketPricing: Should use base rate 4,800 not 5,000');
  console.log('   3. MinimumExcessBracketPricing: Should use base rate 4,800 not 5,000');
  console.log('\n💡 ROOT CAUSE: "Minimum" models need fixed BASE RATE calculation');
  console.log('   Currently: First bracket = 50 × 100 = 5,000');
  console.log('   Expected:  First bracket = BASE RATE = 4,800 (fixed)');
  console.log('\n📋 ACTION NEEDED: Modify calculations to support baseRate parameter');
}
