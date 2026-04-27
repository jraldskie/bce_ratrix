// Updated calculation test with new formulas
function calculateFixedBracketPricing(weight, rate) {
  return weight * rate;
}

function calculateFlatBracketPricing(weight, brackets) {
  if (!brackets || brackets.length === 0) return 0;
  for (let bracket of brackets) {
    if (weight >= bracket.minWeight && weight <= bracket.maxWeight) {
      return bracket.flatRate || bracket.rate;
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
      return bracket.baseRate || bracket.rate;
    }
  }
  return 0;
}

function calculateMinimumCumulativeBracketPricing(weight, brackets) {
  if (!brackets || brackets.length === 0) return 0;
  let remaining = weight;
  let total = 0;
  for (let i = 0; i < brackets.length; i++) {
    const bracket = brackets[i];
    if (remaining <= 0) break;
    const bracketSize = bracket.maxWeight - bracket.minWeight + 1;
    const weightInBracket = Math.min(remaining, bracketSize);
    if (i === 0) {
      // First bracket: use baseRate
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
  for (let i = 0; i < brackets.length; i++) {
    const bracket = brackets[i];
    if (remaining <= 0) break;
    const bracketSize = bracket.maxWeight - bracket.minWeight + 1;
    const weightInBracket = Math.min(remaining, bracketSize);
    if (i === 0) {
      // First bracket: use baseRate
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
}

function formatPrice(price) {
  if (isNaN(price)) return '₱0.00';
  return '₱' + parseFloat(price).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

// Test data with new fields
const brackets = [
  { id: 1, minWeight: 1, maxWeight: 50, rate: 100, baseRate: 4800, flatRate: 4800 },
  { id: 2, minWeight: 51, maxWeight: 100, rate: 95, baseRate: 9500, flatRate: 9500 },
  { id: 3, minWeight: 101, maxWeight: 150, rate: 90, baseRate: 13500, flatRate: 13500 },
  { id: 4, minWeight: 151, maxWeight: 500, rate: 85, baseRate: 42500, flatRate: 42500 },
];

console.log('\n╔════════════════════════════════════════════════════╗');
console.log('║   UPDATED PRICING CALCULATIONS TEST REPORT        ║');
console.log('╚════════════════════════════════════════════════════╝\n');
console.log('Sample Data: Weight=85kg, 45kg');
console.log('Brackets: [1-50]@100/kg, [51-100]@95/kg, [101-150]@90/kg, [151-500]@85/kg\n');

const tests = [
  {
    name: '1. Fixed Bracket Pricing (85kg)',
    description: 'Formula: 85 × 95',
    calc: () => calculateFixedBracketPricing(85, 95),
    expected: 8075,
    expectedStr: '₱8,075.00'
  },
  {
    name: '2. Flat Bracket Pricing (85kg)',
    description: 'Formula: IF 85 in [51-100], return flatRate',
    calc: () => calculateFlatBracketPricing(85, brackets),
    expected: 9500,
    expectedStr: '₱9,500.00'
  },
  {
    name: '3. Cumulative Bracket Pricing (85kg)',
    description: 'Formula: (50×100) + (35×95)',
    calc: () => calculateCumulativeBracketPricing(85, brackets),
    expected: 8325,
    expectedStr: '₱8,325.00'
  },
  {
    name: '4. Minimum Fixed Bracket (45kg)',
    description: 'Formula: IF 45 in [1-50], return baseRate',
    calc: () => calculateMinimumFixedBracketPricing(45, brackets),
    expected: 4800,
    expectedStr: '₱4,800.00'
  },
  {
    name: '5. Minimum Cumulative Bracket (85kg)',
    description: 'Formula: baseRate + (35×95)',
    calc: () => calculateMinimumCumulativeBracketPricing(85, brackets),
    expected: 8125,
    expectedStr: '₱8,125.00'
  },
  {
    name: '6. Minimum Cumulative Bracket (45kg)',
    description: 'Formula: IF 45 in [1-50], return baseRate',
    calc: () => calculateMinimumCumulativeBracketPricing(45, brackets),
    expected: 4800,
    expectedStr: '₱4,800.00'
  },
  {
    name: '7. Excess Bracket Pricing (85kg)',
    description: 'Formula: (50×100) + (35×95)',
    calc: () => calculateExcessBracketPricing(85, brackets),
    expected: 8325,
    expectedStr: '₱8,325.00'
  },
  {
    name: '8. Minimum Excess Bracket (85kg)',
    description: 'Formula: baseRate + (35×95)',
    calc: () => calculateMinimumExcessBracketPricing(85, brackets),
    expected: 8125,
    expectedStr: '₱8,125.00'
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
  console.log(`  Status:   ${isCorrect ? '✅ PASS' : '❌ FAIL'}\n`);
});

console.log('╔════════════════════════════════════════════════════╗');
console.log(`║   PASSED: ${correctCount}/8   FAILED: ${wrongCount}/8            ║`);
console.log('╚════════════════════════════════════════════════════╝\n');

if (correctCount === 8) {
  console.log('🎉 ALL CALCULATIONS ARE NOW CORRECT!\n');
  console.log('Summary of fixes:');
  console.log('✅ Fixed Bracket Pricing: 85 × 95 = 8,075');
  console.log('✅ Flat Bracket Pricing: Returns flatRate (9,500)');
  console.log('✅ Cumulative Bracket Pricing: (50×100) + (35×95) = 8,325');
  console.log('✅ Minimum Fixed Bracket: Returns baseRate (4,800) for 45kg');
  console.log('✅ Minimum Cumulative Bracket: baseRate (4,800) + (35×95) = 8,125');
  console.log('✅ Excess Bracket Pricing: (50×100) + (35×95) = 8,325');
  console.log('✅ Minimum Excess Bracket: baseRate (4,800) + (35×95) = 8,125');
} else {
  console.log('⚠️ Some calculations still need review.');
}
