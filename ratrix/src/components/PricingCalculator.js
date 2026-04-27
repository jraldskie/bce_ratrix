import React, { useState, useCallback, useMemo } from 'react';
import {
  calculateFixedBracketPricing,
  calculateFlatBracketPricing,
  calculateCumulativeBracketPricing,
  calculateMinimumFixedBracketPricing,
  calculateMinimumCumulativeBracketPricing,
  calculateExcessBracketPricing,
  calculateMinimumExcessBracketPricing,
  formatPrice,
} from '../utils/calculations';
import { PHILIPPINES_LOCATIONS, CUSTOMER_NAMES } from '../utils/locations';
import '../styles/PricingCalculator.css';

const PRICING_MODELS = [
  { id: 'fixed', name: 'Fixed Bracket Pricing', formula: 'Actual Weight × Bracket Rate' },
  { id: 'flat', name: 'Flat Bracket Pricing', formula: 'Fixed rate if weight within range' },
  { id: 'cumulative', name: 'Cumulative Bracket Pricing', formula: 'Distributed across brackets' },
  { id: 'minFixed', name: 'Minimum Fixed Bracket Pricing', formula: 'Weight × Rate from table' },
  { id: 'minCumulative', name: 'Minimum Cumulative Bracket Pricing', formula: 'Weight distributed across brackets' },
  { id: 'excess', name: 'Excess Bracket Pricing', formula: 'Weight distributed across brackets' },
  { id: 'minExcess', name: 'Minimum Excess Bracket Pricing', formula: 'Weight distributed across brackets' },
];

function PricingCalculator() {
  const [customerName, setCustomerName] = useState('');
  const [origin, setOrigin] = useState('');
  const [destination, setDestination] = useState('');
  const [pricingModel, setPricingModel] = useState('fixed');
  const [weight, setWeight] = useState('');
  const [brackets, setBrackets] = useState([
    { id: 1, minWeight: 1, maxWeight: 50, rate: 100, baseRate: 4800, flatRate: 4800 },
    { id: 2, minWeight: 51, maxWeight: 100, rate: 95, baseRate: 9500, flatRate: 9500 },
    { id: 3, minWeight: 101, maxWeight: 150, rate: 90, baseRate: 13500, flatRate: 13500 },
    { id: 4, minWeight: 151, maxWeight: 500, rate: 85, baseRate: 42500, flatRate: 42500 },
  ]);
  const [originSearch, setOriginSearch] = useState('');
  const [destSearch, setDestSearch] = useState('');
  const [showOriginDropdown, setShowOriginDropdown] = useState(false);
  const [showDestDropdown, setShowDestDropdown] = useState(false);
  const [showCustomerDropdown, setShowCustomerDropdown] = useState(false);

  const filteredOrigins = useMemo(() => {
    return PHILIPPINES_LOCATIONS.filter(loc =>
      loc.toLowerCase().includes(originSearch.toLowerCase())
    );
  }, [originSearch]);

  const filteredDestinations = useMemo(() => {
    return PHILIPPINES_LOCATIONS.filter(loc =>
      loc.toLowerCase().includes(destSearch.toLowerCase())
    );
  }, [destSearch]);

  const handleBracketChange = useCallback((id, field, value) => {
    setBrackets(brackets.map(bracket =>
      bracket.id === id ? { ...bracket, [field]: parseFloat(value) || 0 } : bracket
    ));
  }, [brackets]);

  const addBracket = useCallback(() => {
    const newId = Math.max(...brackets.map(b => b.id), 0) + 1;
    setBrackets([...brackets, { id: newId, minWeight: 0, maxWeight: 0, rate: 0, baseRate: 0, flatRate: 0 }]);
  }, [brackets]);

  const deleteBracket = useCallback((id) => {
    if (brackets.length > 1) {
      setBrackets(brackets.filter(bracket => bracket.id !== id));
    }
  }, [brackets]);

  const calculateTotal = useCallback(() => {
    const w = parseFloat(weight);
    if (isNaN(w) || w <= 0) return 0;

    switch (pricingModel) {
      case 'fixed':
        // Use first bracket rate for simplicity
        return calculateFixedBracketPricing(w, brackets[0]?.rate || 0);

      case 'flat':
        return calculateFlatBracketPricing(w, brackets);

      case 'cumulative':
        return calculateCumulativeBracketPricing(w, brackets);

      case 'minFixed':
        return calculateMinimumFixedBracketPricing(w, brackets);

      case 'minCumulative':
        return calculateMinimumCumulativeBracketPricing(w, brackets);

      case 'excess':
        return calculateExcessBracketPricing(w, brackets);

      case 'minExcess':
        return calculateMinimumExcessBracketPricing(w, brackets);

      default:
        return 0;
    }
  }, [weight, pricingModel, brackets]);

  const total = calculateTotal();
  const activeModel = PRICING_MODELS.find(m => m.id === pricingModel);

  // Generate exact formula breakdown
  const getFormulaBreakdown = useCallback(() => {
    const w = parseFloat(weight);
    if (isNaN(w) || w <= 0) return '';

    let breakdown = '';
    let matchingBracket = null;
    let remaining = w;

    switch (pricingModel) {
      case 'fixed':
        matchingBracket = brackets.find(b => w >= b.minWeight && w <= b.maxWeight);
        if (matchingBracket) {
          breakdown = `${w} kg × ₱${matchingBracket.rate}/kg = ₱${(w * matchingBracket.rate).toFixed(2)}`;
        }
        break;

      case 'flat':
        matchingBracket = brackets.find(b => w >= b.minWeight && w <= b.maxWeight);
        if (matchingBracket) {
          breakdown = `${w} kg falls in [${matchingBracket.minWeight}-${matchingBracket.maxWeight}] bracket = ₱${matchingBracket.flatRate.toFixed(2)} (flat rate)`;
        }
        break;

      case 'cumulative':
        let parts = [];
        remaining = w;
        for (let bracket of brackets) {
          if (remaining <= 0) break;
          const bracketSize = bracket.maxWeight - bracket.minWeight + 1;
          const weightInBracket = Math.min(remaining, bracketSize);
          if (weightInBracket > 0) {
            parts.push(`(${weightInBracket} kg × ₱${bracket.rate}/kg)`);
            remaining -= weightInBracket;
          }
        }
        breakdown = parts.join(' + ') + ` = ₱${total.toFixed(2)}`;
        break;

      case 'minFixed':
        matchingBracket = brackets.find(b => w >= b.minWeight && w <= b.maxWeight);
        if (matchingBracket) {
          breakdown = `${w} kg falls in [${matchingBracket.minWeight}-${matchingBracket.maxWeight}] bracket = ₱${matchingBracket.baseRate.toFixed(2)} (base rate/minimum)`;
        }
        break;

      case 'minCumulative':
        matchingBracket = brackets.find(b => w >= b.minWeight && w <= b.maxWeight);
        if (matchingBracket) {
          let parts = [];
          parts.push(`₱${matchingBracket.baseRate.toFixed(2)} (base rate for 1st bracket)`);
          remaining = w - (matchingBracket.maxWeight - matchingBracket.minWeight + 1);
          let bracketIndex = brackets.indexOf(matchingBracket);
          for (let i = bracketIndex + 1; i < brackets.length && remaining > 0; i++) {
            const bracket = brackets[i];
            const bracketSize = bracket.maxWeight - bracket.minWeight + 1;
            const weightInBracket = Math.min(remaining, bracketSize);
            if (weightInBracket > 0) {
              parts.push(`(${weightInBracket} kg × ₱${bracket.rate}/kg)`);
              remaining -= weightInBracket;
            }
          }
          breakdown = parts.join(' + ') + ` = ₱${total.toFixed(2)}`;
        }
        break;

      case 'excess':
        let parts2 = [];
        remaining = w;
        for (let bracket of brackets) {
          if (remaining <= 0) break;
          const bracketSize = bracket.maxWeight - bracket.minWeight + 1;
          const weightInBracket = Math.min(remaining, bracketSize);
          if (weightInBracket > 0) {
            parts2.push(`(${weightInBracket} kg × ₱${bracket.rate}/kg)`);
            remaining -= weightInBracket;
          }
        }
        breakdown = parts2.join(' + ') + ` = ₱${total.toFixed(2)}`;
        break;

      case 'minExcess':
        matchingBracket = brackets.find(b => w >= b.minWeight && w <= b.maxWeight);
        if (matchingBracket) {
          let parts3 = [];
          parts3.push(`₱${matchingBracket.baseRate.toFixed(2)} (base rate for 1st bracket)`);
          remaining = w - (matchingBracket.maxWeight - matchingBracket.minWeight + 1);
          let bracketIndex = brackets.indexOf(matchingBracket);
          for (let i = bracketIndex + 1; i < brackets.length && remaining > 0; i++) {
            const bracket = brackets[i];
            const bracketSize = bracket.maxWeight - bracket.minWeight + 1;
            const weightInBracket = Math.min(remaining, bracketSize);
            if (weightInBracket > 0) {
              parts3.push(`(${weightInBracket} kg × ₱${bracket.rate}/kg)`);
              remaining -= weightInBracket;
            }
          }
          breakdown = parts3.join(' + ') + ` = ₱${total.toFixed(2)}`;
        }
        break;

      default:
        breakdown = '';
    }

    return breakdown;
  }, [weight, pricingModel, brackets, total]);

  return (
    <div className="pricing-calculator">
      <div className="calculator-header">
        <h1>Shipping Pricing Calculator</h1>
        <p>Philippines Freight Rate Computation</p>
      </div>

      <div className="calculator-content">
        {/* Header Information */}
        <div className="header-section">
          <div className="form-group">
            <label>Customer Name</label>
            <div className="dropdown-search">
              <input
                type="text"
                placeholder="Select or type customer name..."
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                onFocus={() => setShowCustomerDropdown(true)}
                onBlur={() => setTimeout(() => setShowCustomerDropdown(false), 200)}
              />
              {showCustomerDropdown && (
                <div className="dropdown-list">
                  {CUSTOMER_NAMES.map(name => (
                    <div
                      key={name}
                      className="dropdown-item"
                      onClick={() => {
                        setCustomerName(name);
                        setShowCustomerDropdown(false);
                      }}
                    >
                      {name}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="form-group">
            <label>Origin</label>
            <div className="dropdown-search">
              <input
                type="text"
                placeholder="Search origin..."
                value={originSearch || origin}
                onChange={(e) => setOriginSearch(e.target.value)}
                onFocus={() => setShowOriginDropdown(true)}
                onBlur={() => setTimeout(() => setShowOriginDropdown(false), 200)}
              />
              {showOriginDropdown && (
                <div className="dropdown-list">
                  {filteredOrigins.map(loc => (
                    <div
                      key={loc}
                      className="dropdown-item"
                      onClick={() => {
                        setOrigin(loc);
                        setOriginSearch('');
                        setShowOriginDropdown(false);
                      }}
                    >
                      {loc}
                    </div>
                  ))}
                </div>
              )}
            </div>
            {origin && <div className="selected-value">{origin}</div>}
          </div>

          <div className="form-group">
            <label>Destination</label>
            <div className="dropdown-search">
              <input
                type="text"
                placeholder="Search destination..."
                value={destSearch || destination}
                onChange={(e) => setDestSearch(e.target.value)}
                onFocus={() => setShowDestDropdown(true)}
                onBlur={() => setTimeout(() => setShowDestDropdown(false), 200)}
              />
              {showDestDropdown && (
                <div className="dropdown-list">
                  {filteredDestinations.map(loc => (
                    <div
                      key={loc}
                      className="dropdown-item"
                      onClick={() => {
                        setDestination(loc);
                        setDestSearch('');
                        setShowDestDropdown(false);
                      }}
                    >
                      {loc}
                    </div>
                  ))}
                </div>
              )}
            </div>
            {destination && <div className="selected-value">{destination}</div>}
          </div>

          <div className="form-group">
            <label>Pricing Model</label>
            <select value={pricingModel} onChange={(e) => setPricingModel(e.target.value)}>
              {PRICING_MODELS.map(model => (
                <option key={model.id} value={model.id}>
                  {model.name}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Weight (kg)</label>
            <input
              type="number"
              placeholder="Enter weight in kg"
              value={weight}
              onChange={(e) => setWeight(e.target.value)}
            />
          </div>
        </div>

        {/* Formula Information */}
        {activeModel && (
          <div className="formula-section">
            <div className="formula-info">
              <h3>{activeModel.name}</h3>
              <p className="formula">{activeModel.formula}</p>
            </div>
          </div>
        )}

        {/* Bracket Configuration */}
        <div className="bracket-section">
          <div className="section-header">
            <h2>Bracket Rates Configuration</h2>
          </div>

          <div className="brackets-table">
            <table>
              <thead>
                <tr>
                  <th>Break</th>
                  <th>Min (kg)</th>
                  <th>Max (kg)</th>
                  <th>Rate (₱/kg)</th>
                  <th>Base Rate (₱)</th>
                  <th>Flat Rate (₱)</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {brackets.map((bracket, index) => (
                  <tr key={bracket.id}>
                    <td>{index + 1}</td>
                    <td>
                      <input
                        type="number"
                        value={bracket.minWeight}
                        onChange={(e) => handleBracketChange(bracket.id, 'minWeight', e.target.value)}
                      />
                    </td>
                    <td>
                      <input
                        type="number"
                        value={bracket.maxWeight}
                        onChange={(e) => handleBracketChange(bracket.id, 'maxWeight', e.target.value)}
                      />
                    </td>
                    <td>
                      <input
                        type="number"
                        value={bracket.rate}
                        onChange={(e) => handleBracketChange(bracket.id, 'rate', e.target.value)}
                        step="0.01"
                      />
                    </td>
                    <td>
                      <input
                        type="number"
                        value={bracket.baseRate || 0}
                        onChange={(e) => handleBracketChange(bracket.id, 'baseRate', e.target.value)}
                        step="0.01"
                      />
                    </td>
                    <td>
                      <input
                        type="number"
                        value={bracket.flatRate || 0}
                        onChange={(e) => handleBracketChange(bracket.id, 'flatRate', e.target.value)}
                        step="0.01"
                      />
                    </td>
                    <td>
                      <button
                        className="delete-btn"
                        onClick={() => deleteBracket(bracket.id)}
                        disabled={brackets.length === 1}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <button className="add-row-btn" onClick={addBracket}>
              + Add Bracket Row
            </button>
          </div>
        </div>

        {/* Result */}
        <div className="result-section">
          <div className="result-card">
            <h2>Freight Calculation</h2>
            <div className="result-details">
              {weight && (
                <>
                  <div className="detail-row">
                    <span className="label">Weight:</span>
                    <span className="value">{weight} kg</span>
                  </div>
                  <div className="detail-row">
                    <span className="label">Pricing Model:</span>
                    <span className="value">{activeModel?.name}</span>
                  </div>
                  {origin && (
                    <div className="detail-row">
                      <span className="label">Route:</span>
                      <span className="value">{origin} → {destination}</span>
                    </div>
                  )}
                  <div className="detail-row formula-breakdown">
                    <span className="label">Formula:</span>
                    <span className="value formula">{getFormulaBreakdown()}</span>
                  </div>
                  <div className="detail-row total">
                    <span className="label">Total Freight:</span>
                    <span className="value total-amount">{formatPrice(total)}</span>
                  </div>
                </>
              )}
              {!weight && (
                <p className="no-data">Enter weight and configure brackets to see calculation</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default PricingCalculator;
