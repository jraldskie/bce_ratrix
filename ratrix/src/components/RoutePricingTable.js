import React, { useState, useCallback, useMemo } from 'react';
import { PHILIPPINES_LOCATIONS } from '../utils/locations';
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
import '../styles/RoutePricingTable.css';

const PRICING_MODELS = [
  {
    id: 'fixed',
    name: 'Fixed Bracket Pricing',
    formula: 'Actual Weight × Bracket Rate',
  },
  {
    id: 'flat',
    name: 'Flat Bracket Pricing',
    formula: 'Fixed rate if weight within bracket range',
  },
  {
    id: 'cumulative',
    name: 'Cumulative Bracket Pricing',
    formula: '(weight × bracket1) + (weight × bracket2) + ...',
  },
  {
    id: 'minFixed',
    name: 'Minimum Fixed Bracket Pricing',
    formula: 'Base rate if within min range, else weight × rate',
  },
  {
    id: 'minCumulative',
    name: 'Minimum Cumulative Bracket Pricing',
    formula: 'Base rate + cumulative remaining brackets',
  },
  {
    id: 'excess',
    name: 'Excess Bracket Pricing',
    formula: '(base weight × base rate) + (excess weight × excess rate)',
  },
  {
    id: 'minExcess',
    name: 'Minimum Excess Bracket Pricing',
    formula: 'Base Rate + (excess weight × excess rate)',
  },
];

function RoutePricingTable() {
  const [pricingModel, setPricingModel] = useState('fixed');
  const [baseRate, setBaseRate] = useState('4800');
  const [minBreakweight, setMinBreakweight] = useState('50');
  const [excessRate, setExcessRate] = useState('95');
  const [routes, setRoutes] = useState([
    {
      id: 1,
      origin: '',
      destination: '',
      excessRate: 0.0,
      rates: [
        { minWeight: 1, maxWeight: 50, rate: 0.0 },
        { minWeight: 51, maxWeight: 100, rate: 0.0 },
        { minWeight: 101, maxWeight: 150, rate: 0.0 },
        { minWeight: 151, maxWeight: 500, rate: 0.0 },
      ],
    },
  ]);

  const [selectedRouteId, setSelectedRouteId] = useState(1);
  const [testWeight, setTestWeight] = useState('85');
//   const [originSearch, setOriginSearch] = useState('');
//   const [destSearch, setDestSearch] = useState('');
  const [showOriginDropdown, setShowOriginDropdown] = useState(null);
  const [showDestDropdown, setShowDestDropdown] = useState(null);

  const filteredLocations = (search) => {
    if (!search) return PHILIPPINES_LOCATIONS;
    return PHILIPPINES_LOCATIONS.filter(loc =>
      loc.toLowerCase().includes(search.toLowerCase())
    );
  };

  const selectedRoute = useMemo(
    () => routes.find(r => r.id === selectedRouteId),
    [routes, selectedRouteId]
  );

  const bracketInfo = useMemo(() => {
    if (!selectedRoute || !testWeight) return null;
    const weight = parseFloat(testWeight);
    if (isNaN(weight)) return null;

    const bracket = selectedRoute.rates.find(
      r => weight >= r.minWeight && weight <= r.maxWeight
    );
    return bracket ? { weight, bracket } : null;
  }, [selectedRoute, testWeight]);

  const calculatedTotal = useMemo(() => {
    if (!selectedRoute || !testWeight) return 0;
    const weight = parseFloat(testWeight);
    if (isNaN(weight)) return 0;

    switch (pricingModel) {
      case 'fixed':
        if (!bracketInfo) return 0;
        return calculateFixedBracketPricing(weight, bracketInfo.bracket.rate);

      case 'flat':
        return calculateFlatBracketPricing(weight, selectedRoute.rates);

      case 'cumulative':
        return calculateCumulativeBracketPricing(weight, selectedRoute.rates);

      case 'minFixed': {
        const min = parseInt(minBreakweight);
        const max = selectedRoute.rates[0]?.maxWeight || 50;
        const br = parseFloat(baseRate) || 0;
        const stdRate = selectedRoute.rates[0]?.rate || 0;
        return calculateMinimumFixedBracketPricing(weight, min, max, br, stdRate);
      }

      case 'minCumulative': {
        const br = parseFloat(baseRate) || 0;
        const min = parseInt(minBreakweight);
        const remainingBrackets = selectedRoute.rates.slice(1);
        return calculateMinimumCumulativeBracketPricing(weight, br, min, remainingBrackets);
      }

      case 'excess': {
        const baseMaxWeight = selectedRoute.rates[0]?.maxWeight || 50;
        const baseRt = selectedRoute.rates[0]?.rate || 0;
        const excessRt = parseFloat(selectedRoute.excessRate) || parseFloat(excessRate) || 0;
        return calculateExcessBracketPricing(weight, baseMaxWeight, baseRt, excessRt);
      }

      case 'minExcess': {
        const baseMaxWeight = selectedRoute.rates[0]?.maxWeight || 50;
        const br = parseFloat(baseRate) || 0;
        const excessRt = parseFloat(selectedRoute.excessRate) || parseFloat(excessRate) || 0;
        return calculateMinimumExcessBracketPricing(weight, baseMaxWeight, br, excessRt);
      }

      default:
        return 0;
    }
  }, [selectedRoute, testWeight, pricingModel, baseRate, minBreakweight, excessRate, bracketInfo]);

  const addRow = useCallback(() => {
    const newId = Math.max(...routes.map(r => r.id), 0) + 1;
    const defaultRates = [
      { minWeight: 1, maxWeight: 50, rate: 0.0 },
      { minWeight: 51, maxWeight: 100, rate: 0.0 },
      { minWeight: 101, maxWeight: 150, rate: 0.0 },
      { minWeight: 151, maxWeight: 500, rate: 0.0 },
    ];
    const newRoute = {
      id: newId,
      origin: '',
      destination: '',
      excessRate: 0.0,
      rates: routes[0]?.rates.length ? routes[0].rates.map(r => ({ ...r })) : defaultRates,
    };
    setRoutes([...routes, newRoute]);
    setSelectedRouteId(newId);
  }, [routes]);

  const deleteRow = useCallback((id) => {
    if (routes.length > 1) {
      setRoutes(routes.filter(route => route.id !== id));
      if (selectedRouteId === id) {
        setSelectedRouteId(routes[0]?.id);
      }
    }
  }, [routes, selectedRouteId]);

  const updateRoute = useCallback((id, field, value) => {
    setRoutes(routes.map(route =>
      route.id === id ? { ...route, [field]: value } : route
    ));
  }, [routes]);

  const updateRate = useCallback((id, rateIndex, field, value) => {
    setRoutes(routes.map(route => {
      if (route.id === id) {
        const newRates = [...route.rates];
        newRates[rateIndex] = {
          ...newRates[rateIndex],
          [field]: field === 'rate' ? parseFloat(value) || 0 : parseInt(value) || 0,
        };
        return { ...route, rates: newRates };
      }
      return route;
    }));
  }, [routes]);

  const addBreakweight = useCallback(() => {
    setRoutes(routes.map(route => {
      const lastRate = route.rates[route.rates.length - 1];
      const newMinWeight = lastRate.maxWeight + 1;
      const newMaxWeight = newMinWeight + 99;
      return {
        ...route,
        rates: [
          ...route.rates,
          {
            minWeight: newMinWeight,
            maxWeight: newMaxWeight,
            rate: lastRate.rate,
          },
        ],
      };
    }));
  }, [routes]);

  const updateBracket = useCallback((rateIndex, field, value) => {
    setRoutes(routes.map(route => {
      const newRates = [...route.rates];
      newRates[rateIndex] = {
        ...newRates[rateIndex],
        [field]: parseInt(value) || 0,
      };
      return { ...route, rates: newRates };
    }));
  }, [routes]);

  return (
    <div className="route-pricing-container">
      {/* Header */}
      <div className="pricing-header">
        <div className="header-top">
          <h1>Pricing Model Calculator</h1>
        </div>
        <div className="model-selector">
            <label>Select Pricing Model:</label>
            <select value={pricingModel} onChange={(e) => setPricingModel(e.target.value)}>
              {PRICING_MODELS.map(model => (
                <option key={model.id} value={model.id}>
                  {model.name}
                </option>
              ))}
            </select>
        </div>

        {(pricingModel === 'minFixed' || pricingModel === 'minCumulative') && (
          <div className="model-params">
            <div className="param-group">
              <label>Base Rate (₱):</label>
              <input
                type="number"
                value={baseRate}
                onChange={(e) => setBaseRate(e.target.value)}
              />
            </div>
            <div className="param-group">
              <label>Min Break Weight (kg):</label>
              <input
                type="number"
                value={minBreakweight}
                onChange={(e) => setMinBreakweight(e.target.value)}
              />
            </div>
          </div>
        )}

        {(pricingModel === 'excess' || pricingModel === 'minExcess') && (
          <div className="model-params">
            {pricingModel === 'minExcess' && (
              <div className="param-group">
                <label>Base Rate (₱):</label>
                <input
                  type="number"
                  value={baseRate}
                  onChange={(e) => setBaseRate(e.target.value)}
                />
              </div>
            )}
            <div className="param-group">
              <label>Excess Rate (₱/kg):</label>
              <input
                type="number"
                value={excessRate}
                onChange={(e) => setExcessRate(e.target.value)}
              />
            </div>
          </div>
        )}
      </div>

      {/* Main Pricing Table */}
      <div className="pricing-table-wrapper">
        <table className="pricing-table">
          <thead>
            <tr>
              <th className="th-origin">Origin</th>
              <th className="th-destination">Destination</th>
              {(pricingModel === 'excess' || pricingModel === 'minExcess') ? (
                <>
                  <th className="th-bracket">
                    <div className="bracket-edit">
                      <input
                        type="number"
                        value={routes[0]?.rates[0]?.minWeight || 1}
                        onChange={(e) => updateBracket(0, 'minWeight', e.target.value)}
                        className="bracket-input"
                        title="Min weight"
                      />
                      <span className="bracket-dash">-</span>
                      <input
                        type="number"
                        value={routes[0]?.rates[0]?.maxWeight || 50}
                        onChange={(e) => updateBracket(0, 'maxWeight', e.target.value)}
                        className="bracket-input"
                        title="Max weight"
                      />
                    </div>
                  </th>
                  <th className="th-bracket">Excess</th>
                </>
              ) : (
                <>
                  {routes[0]?.rates.map((rate, idx) => (
                    <th key={idx} className="th-bracket">
                      <div className="bracket-edit">
                        <input
                          type="number"
                          value={rate.minWeight}
                          onChange={(e) => updateBracket(idx, 'minWeight', e.target.value)}
                          className="bracket-input"
                          title="Min weight"
                        />
                        <span className="bracket-dash">-</span>
                        <input
                          type="number"
                          value={rate.maxWeight}
                          onChange={(e) => updateBracket(idx, 'maxWeight', e.target.value)}
                          className="bracket-input"
                          title="Max weight"
                        />
                      </div>
                    </th>
                  ))}
                  <th className="th-breakweight">
                    <button className="btn-breakweight" onClick={addBreakweight}>
                      + Break weight
                    </button>
                  </th>
                </>
              )}
            </tr>
          </thead>
          <tbody>
            {routes.map((route) => (
              <tr key={route.id} className="route-row">
                <td className="td-origin">
                  <div className="location-dropdown">
                    <input
                      type="text"
                      placeholder="Select origin..."
                      value={route.origin}
                      onChange={(e) => updateRoute(route.id, 'origin', e.target.value)}
                      onFocus={() => setShowOriginDropdown(route.id)}
                      onBlur={() => setTimeout(() => setShowOriginDropdown(null), 150)}
                    />
                    {showOriginDropdown === route.id && (
                      <div className="dropdown-menu">
                        {filteredLocations(route.origin).map(loc => (
                          <div
                            key={loc}
                            className="dropdown-item"
                            onClick={() => {
                              updateRoute(route.id, 'origin', loc);
                              setShowOriginDropdown(null);
                            }}
                          >
                            {loc}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </td>
                <td className="td-destination">
                  <div className="location-dropdown">
                    <input
                      type="text"
                      placeholder="Select destination..."
                      value={route.destination}
                      onChange={(e) => updateRoute(route.id, 'destination', e.target.value)}
                      onFocus={() => setShowDestDropdown(route.id)}
                      onBlur={() => setTimeout(() => setShowDestDropdown(null), 150)}
                    />
                    {showDestDropdown === route.id && (
                      <div className="dropdown-menu">
                        {filteredLocations(route.destination).map(loc => (
                          <div
                            key={loc}
                            className="dropdown-item"
                            onClick={() => {
                              updateRoute(route.id, 'destination', loc);
                              setShowDestDropdown(null);
                            }}
                          >
                            {loc}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </td>
                {(pricingModel === 'excess' || pricingModel === 'minExcess') ? (
                  <>
                    <td className="td-rate">
                      <input
                        type="number"
                        step="0.01"
                        value={route.rates[0]?.rate || 0}
                        onChange={(e) => updateRate(route.id, 0, 'rate', e.target.value)}
                        className="rate-cell"
                      />
                    </td>
                    <td className="td-rate">
                      <input
                        type="number"
                        step="0.01"
                        value={route.excessRate || 0}
                        onChange={(e) => updateRoute(route.id, 'excessRate', parseFloat(e.target.value) || 0)}
                        className="rate-cell"
                      />
                    </td>
                  </>
                ) : (
                  <>
                    {route.rates.map((rate, rateIdx) => (
                      <td key={rateIdx} className="td-rate">
                        <input
                          type="number"
                          step="0.01"
                          value={rate.rate}
                          onChange={(e) => updateRate(route.id, rateIdx, 'rate', e.target.value)}
                          className="rate-cell"
                        />
                      </td>
                    ))}
                  </>
                )}
                <td className="td-action">
                  <button
                    className="btn-delete"
                    onClick={() => deleteRow(route.id)}
                    disabled={routes.length === 1}
                    title="Delete this route"
                  >
                    ×
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Add Row Button */}
      <div className="add-row-section">
        <button className="btn-add-row" onClick={addRow}>
          + Add Row
        </button>
      </div>

      {/* Scenario Section */}
      <div className="scenario-section">
        <div className="scenario-header">
          <strong>Scenario:</strong>
        </div>
        <div className="scenario-content">
          {selectedRoute && testWeight ? (
            <>
              <p>Client shipped {testWeight} kilos of cargo using {PRICING_MODELS.find(m => m.id === pricingModel)?.name}.</p>
              {pricingModel === 'fixed' && bracketInfo && (
                <>
                  <p>Client's cargo falls in the {bracketInfo.bracket.minWeight}-{bracketInfo.bracket.maxWeight}kg bracket with a price of {formatPrice(bracketInfo.bracket.rate)} per kilo.</p>
                  <p>Calculation: {testWeight} × {formatPrice(bracketInfo.bracket.rate)}</p>
                </>
              )}
              {pricingModel === 'flat' && bracketInfo && (
                <>
                  <p>Client's cargo falls in the {bracketInfo.bracket.minWeight}-{bracketInfo.bracket.maxWeight}kg bracket with a fixed rate of {formatPrice(bracketInfo.bracket.rate)}.</p>
                </>
              )}
              {pricingModel === 'cumulative' && (
                <>
                  <p>Weight is distributed across multiple brackets and summed:</p>
                  <p>{selectedRoute.rates.map(r => `(${r.minWeight}-${r.maxWeight}: ${formatPrice(r.rate)})`).join(' + ')}</p>
                </>
              )}
              {pricingModel === 'minFixed' && bracketInfo && (
                <>
                  <p>Checking if {testWeight}kg falls within minimum range ({minBreakweight}kg minimum):</p>
                  <p>{testWeight} {testWeight >= parseInt(minBreakweight) ? '>=' : '<'} {minBreakweight} → {testWeight >= parseInt(minBreakweight) ? `Uses base rate ${formatPrice(baseRate)}` : `Calculates as ${testWeight} × rate`}</p>
                </>
              )}
              {pricingModel === 'minCumulative' && (
                <>
                  <p>Base Rate: {formatPrice(baseRate)} + Cumulative for remaining weight</p>
                </>
              )}
              {pricingModel === 'excess' && selectedRoute && (
                <>
                  <p>Base bracket: 1-{selectedRoute.rates[0]?.maxWeight}kg at {formatPrice(selectedRoute.rates[0]?.rate)}/kg</p>
                  <p>Excess weight: {testWeight} - {selectedRoute.rates[0]?.maxWeight} = {Math.max(0, testWeight - selectedRoute.rates[0]?.maxWeight)}kg at {formatPrice(excessRate)}/kg</p>
                  <p>Calculation: ({selectedRoute.rates[0]?.maxWeight} × {formatPrice(selectedRoute.rates[0]?.rate)}) + ({Math.max(0, testWeight - selectedRoute.rates[0]?.maxWeight)} × {formatPrice(excessRate)})</p>
                </>
              )}
              {pricingModel === 'minExcess' && selectedRoute && (
                <>
                  <p>Base Rate: {formatPrice(baseRate)}</p>
                  <p>Excess weight: {testWeight} - {selectedRoute.rates[0]?.maxWeight} = {Math.max(0, testWeight - selectedRoute.rates[0]?.maxWeight)}kg at {formatPrice(excessRate)}/kg</p>
                  <p>Calculation: {formatPrice(baseRate)} + ({Math.max(0, testWeight - selectedRoute.rates[0]?.maxWeight)} × {formatPrice(excessRate)})</p>
                </>
              )}
              <p className="total-calc">The Freight charge for the shipment is <strong>{formatPrice(calculatedTotal)}</strong>; additional charges are not included in this price.</p>
            </>
          ) : (
            <p>Select a route and enter a weight to see the scenario calculation</p>
          )}
        </div>
      </div>

      {/* Test Input Section */}
      <div className="test-section">
        <div className="test-controls">
          <div className="control-group">
            <label>Select Route:</label>
            <select
              value={selectedRouteId}
              onChange={(e) => setSelectedRouteId(parseInt(e.target.value))}
              className="route-selector"
            >
              {routes.map(route => (
                <option key={route.id} value={route.id}>
                  {route.origin} → {route.destination}
                </option>
              ))}
            </select>
          </div>
          <div className="control-group">
            <label>Test Weight (kg):</label>
            <input
              type="number"
              value={testWeight}
              onChange={(e) => setTestWeight(e.target.value)}
              placeholder="Enter weight"
              className="weight-input"
            />
          </div>
        </div>
      </div>

      {/* Formula Section */}
      <div className="formula-section">
        <table className="formula-table">
          <tbody>
            <tr>
              <td className="label">Model:</td>
              <td className="value">{PRICING_MODELS.find(m => m.id === pricingModel)?.name}</td>
            </tr>
            <tr>
              <td className="label">Formula:</td>
              <td className="value">{PRICING_MODELS.find(m => m.id === pricingModel)?.formula}</td>
            </tr>
            <tr>
              <td className="label">Sample:</td>
              <td className="value">
                {pricingModel === 'fixed' && bracketInfo
                  ? `${testWeight} × ${formatPrice(bracketInfo.bracket.rate)}`
                  : pricingModel === 'flat' && bracketInfo
                  ? `${testWeight}kg in range [${bracketInfo.bracket.minWeight}-${bracketInfo.bracket.maxWeight}]`
                  : pricingModel === 'cumulative'
                  ? `Distributed across brackets`
                  : pricingModel === 'minFixed'
                  ? `${testWeight}kg vs min:${minBreakweight}kg, base:${formatPrice(baseRate)}`
                  : pricingModel === 'minCumulative'
                  ? `Base ${formatPrice(baseRate)} + remaining brackets`
                  : pricingModel === 'excess' && selectedRoute
                  ? `(${selectedRoute.rates[0]?.maxWeight} × ${formatPrice(selectedRoute.rates[0]?.rate)}) + (${Math.max(0, testWeight - selectedRoute.rates[0]?.maxWeight)} × ${formatPrice(excessRate)})`
                  : pricingModel === 'minExcess' && selectedRoute
                  ? `${formatPrice(baseRate)} + (${Math.max(0, testWeight - selectedRoute.rates[0]?.maxWeight)} × ${formatPrice(excessRate)})`
                  : '—'}
              </td>
            </tr>
            <tr className="total-row">
              <td className="label">Total:</td>
              <td className="value total">{formatPrice(calculatedTotal)}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default RoutePricingTable;
