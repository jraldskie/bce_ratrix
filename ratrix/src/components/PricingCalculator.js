import React, { useState, useCallback, useMemo } from 'react';
import {
  calculateFixedBracketPricing,
  calculateFlatBracketPricing,
  calculateCumulativeBracketPricing,
  calculateMinimumFixedBracketPricing,
  calculateMinimumCumulativeBracketPricing,
  formatPrice,
} from '../utils/calculations';
import { PHILIPPINES_LOCATIONS, CUSTOMER_NAMES } from '../utils/locations';
import '../styles/PricingCalculator.css';

const PRICING_MODELS = [
  { id: 'fixed', name: 'Fixed Bracket Pricing', formula: 'Actual Weight × Bracket Rate' },
  { id: 'flat', name: 'Flat Bracket Pricing', formula: 'Fixed rate if weight within range' },
  { id: 'cumulative', name: 'Cumulative Bracket Pricing', formula: 'Distributed across brackets' },
  { id: 'minFixed', name: 'Minimum Fixed Bracket Pricing', formula: 'Minimum rate within range or calculated' },
  { id: 'minCumulative', name: 'Minimum Cumulative Bracket Pricing', formula: 'Base rate + remaining brackets' },
];

function PricingCalculator() {
  const [customerName, setCustomerName] = useState('');
  const [origin, setOrigin] = useState('');
  const [destination, setDestination] = useState('');
  const [pricingModel, setPricingModel] = useState('fixed');
  const [weight, setWeight] = useState('');
  const [brackets, setBrackets] = useState([
    { id: 1, minWeight: 1, maxWeight: 50, rate: 100 },
    { id: 2, minWeight: 51, maxWeight: 100, rate: 95 },
    { id: 3, minWeight: 101, maxWeight: 150, rate: 90 },
    { id: 4, minWeight: 151, maxWeight: 500, rate: 85 },
  ]);
  const [baseRate, setBaseRate] = useState('4800');
  const [minWeight, setMinWeight] = useState('50');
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
    setBrackets([...brackets, { id: newId, minWeight: 0, maxWeight: 0, rate: 0 }]);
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
        const min = parseFloat(minWeight);
        const max = brackets[0]?.maxWeight || 50;
        const br = parseFloat(baseRate) || 0;
        const stdRate = brackets[0]?.rate || 0;
        return calculateMinimumFixedBracketPricing(w, min, max, br, stdRate);

      case 'minCumulative':
        const min2 = parseFloat(minWeight);
        const br2 = parseFloat(baseRate) || 0;
        const remainingBrackets = brackets.slice(1);
        return calculateMinimumCumulativeBracketPricing(w, br2, min2, remainingBrackets);

      default:
        return 0;
    }
  }, [weight, pricingModel, brackets, baseRate, minWeight]);

  const total = calculateTotal();
  const activeModel = PRICING_MODELS.find(m => m.id === pricingModel);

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
            {(pricingModel === 'minFixed' || pricingModel === 'minCumulative') && (
              <div className="base-rate-input">
                <label>Base Rate (₱):</label>
                <input
                  type="number"
                  value={baseRate}
                  onChange={(e) => setBaseRate(e.target.value)}
                />
              </div>
            )}
            {(pricingModel === 'minFixed' || pricingModel === 'minCumulative') && (
              <div className="base-rate-input">
                <label>Min Weight (kg):</label>
                <input
                  type="number"
                  value={minWeight}
                  onChange={(e) => setMinWeight(e.target.value)}
                />
              </div>
            )}
          </div>

          <div className="brackets-table">
            <table>
              <thead>
                <tr>
                  <th>Break Weight</th>
                  <th>Min Weight (kg)</th>
                  <th>Max Weight (kg)</th>
                  <th>Rate (₱)</th>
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
