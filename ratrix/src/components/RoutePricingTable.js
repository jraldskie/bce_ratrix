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
    scenario: 'Predefined price brackets where each tier has a fixed rate per unit.',
    example: 'Example: 85kg in 51-100 bracket @ ₱90/kg = 85 × 90 = ₱7,650',
  },
  {
    id: 'flat',
    name: 'Flat Bracket Pricing',
    formula: 'Fixed rate if weight within bracket range',
    scenario: 'A fixed rate applies to a range or bracket, regardless of exact quantity or weight.',
    example: 'Example: 75kg in 51-100 bracket @ ₱5,000 flat = ₱5,000 (regardless of weight)',
  },
  {
    id: 'cumulative',
    name: 'Cumulative Bracket Pricing',
    formula: '(weight × bracket1) + (weight × bracket2) + ...',
    scenario: 'Each bracket has its own rate and is applied only to the portion within that bracket.',
    example: 'Example: 85kg = (50 × ₱100) + (35 × ₱95) = ₱5,000 + ₱3,325 = ₱8,325',
  },
  {
    id: 'minFixed',
    name: 'Minimum Fixed Bracket Pricing',
    formula: 'Weight × Rate from table',
    scenario: 'Pricing strategy that applies minimum rate for specific bracket, but when exceeding other computations apply.',
    example: 'Example: 85kg in 51-100 bracket = ₱100 (minimum base) + (35kg × ₱95) = ₱3,425',
  },
  {
    id: 'minCumulative',
    name: 'Minimum Cumulative Bracket Pricing',
    formula: 'Weight distributed across brackets',
    scenario: 'Cumulative pricing with minimum rate for specific bracket.',
    example: 'Example: 85kg = ₱100 (base) + (50 × ₱95) + (35 × ₱90) = ₱8,400',
  },
  {
    id: 'excess',
    name: 'Excess Bracket Pricing',
    formula: '(base weight × base rate) + (excess weight × excess rate)',
    scenario: 'Excess (above the bracket) is charged separately at an excess rate.',
    example: 'Example: 85kg = (50 × ₱100) + (35 × ₱95) = ₱5,000 + ₱3,325 = ₱8,325',
  },
  {
    id: 'minExcess',
    name: 'Minimum Excess Bracket Pricing',
    formula: 'base rate (minimum) + (excess weight × excess rate)',
    scenario: 'Excess bracket pricing with minimum rate for base weight, and charged separately the excess.',
    example: 'Example: 85kg = ₱100 (minimum) + (35 × ₱95) = ₱100 + ₱3,325 = ₱3,425',
  },
];

function RoutePricingTable() {
  const [pricingModel, setPricingModel] = useState('fixed');
  const [tableSearch, setTableSearch] = useState('');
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
  const [showOriginDropdown, setShowOriginDropdown] = useState(null);
  const [showDestDropdown, setShowDestDropdown] = useState(null);
  const [originSearch, setOriginSearch] = useState('');
  const [destSearch, setDestSearch] = useState('');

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

  const visibleRoutes = useMemo(() => {
    const query = tableSearch.trim().toLowerCase();
    if (!query) {
      return routes;
    }

    return routes.filter((route) => {
      const origin = (route.origin || '').toLowerCase();
      const destination = (route.destination || '').toLowerCase();
      return origin.includes(query) || destination.includes(query);
    });
  }, [routes, tableSearch]);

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
        return calculateMinimumFixedBracketPricing(weight, selectedRoute.rates);
      }

      case 'minCumulative': {
        return calculateMinimumCumulativeBracketPricing(weight, selectedRoute.rates);
      }

      case 'excess': {
        return calculateExcessBracketPricing(weight, selectedRoute.rates, selectedRoute.excessRate);
      }

      case 'minExcess': {
        return calculateMinimumExcessBracketPricing(weight, selectedRoute.rates, selectedRoute.excessRate);
      }

      default:
        return 0;
    }
  }, [selectedRoute, testWeight, pricingModel, bracketInfo]);

  const activeModel = useMemo(
    () => PRICING_MODELS.find(model => model.id === pricingModel),
    [pricingModel]
  );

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
    <div className="route-pricing-container" id="pricing-workspace">
      <section className="pricing-hero">
        <div className="hero-copy">
          <p className="hero-kicker">Pricing model workspace</p>
          <h2>{activeModel?.name || 'Pricing Model Calculator'}</h2>
          <p className="hero-description">
            {activeModel?.scenario || 'Select a pricing model to preview the route calculation layout.'}
          </p>
        </div>
      </section>

      <div className="pricing-controls">
        <div className="search-field">
          <label htmlFor="route-search">Search Origin or Destination</label>
          <input
            id="route-search"
            type="search"
            value={tableSearch}
            onChange={(e) => setTableSearch(e.target.value)}
            placeholder="Search Origin or Destination"
          />
        </div>

        <div className="model-selector">
          <label htmlFor="pricing-model-select">Select Pricing Model</label>
          <select
            id="pricing-model-select"
            value={pricingModel}
            onChange={(e) => setPricingModel(e.target.value)}
          >
            {PRICING_MODELS.map(model => (
              <option key={model.id} value={model.id}>
                {model.name}
              </option>
            ))}
          </select>
        </div>
      </div>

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
                      + Break Weight
                    </button>
                  </th>
                </>
              )}
            </tr>
          </thead>
          <tbody>
            {visibleRoutes.length > 0 ? visibleRoutes.map((route) => (
              <tr key={route.id} className="route-row">
                <td className="td-origin">
                  <div className="location-dropdown">
                    <input
                      type="text"
                      placeholder="Search origin..."
                      value={showOriginDropdown === route.id ? originSearch : route.origin}
                      onChange={(e) => setOriginSearch(e.target.value)}
                      onFocus={() => {
                        setShowOriginDropdown(route.id);
                        setOriginSearch('');
                      }}
                      onBlur={() => setTimeout(() => setShowOriginDropdown(null), 150)}
                      className="location-input"
                    />
                    {showOriginDropdown === route.id && (
                      <div className="dropdown-menu">
                        {filteredOrigins.map(loc => (
                          <div
                            key={loc}
                            className="dropdown-item"
                            onClick={() => {
                              updateRoute(route.id, 'origin', loc);
                              setShowOriginDropdown(null);
                              setOriginSearch('');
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
                      placeholder="Search destination..."
                      value={showDestDropdown === route.id ? destSearch : route.destination}
                      onChange={(e) => setDestSearch(e.target.value)}
                      onFocus={() => {
                        setShowDestDropdown(route.id);
                        setDestSearch('');
                      }}
                      onBlur={() => setTimeout(() => setShowDestDropdown(null), 150)}
                      className="location-input"
                    />
                    {showDestDropdown === route.id && (
                      <div className="dropdown-menu">
                        {filteredDestinations.map(loc => (
                          <div
                            key={loc}
                            className="dropdown-item"
                            onClick={() => {
                              updateRoute(route.id, 'destination', loc);
                              setShowDestDropdown(null);
                              setDestSearch('');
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
            )) : (
              <tr className="empty-row">
                <td colSpan={pricingModel === 'excess' || pricingModel === 'minExcess' ? 6 : 7}>
                  No routes match your search.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Add Row Button */}
      <div className="add-row-section">
        <button className="btn-add-row" onClick={addRow}>
          + Add Row
        </button>
      </div>

      <div className="workspace-grid">
        <section className="scenario-section">
          <div className="section-head">
            <h3>Scenario</h3>
          </div>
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
                <div className="scenario-content">
                  {selectedRoute && testWeight ? (
                    <>
                      <p>Client shipped {testWeight} kilos of cargo using {activeModel?.name}.</p>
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
                          <p>Weight {testWeight}kg matches bracket and calculates using rate from table</p>
                        </>
                      )}
                      {pricingModel === 'minCumulative' && (
                        <>
                          <p>Weight distributed across brackets from table</p>
                        </>
                      )}
                      {pricingModel === 'excess' && selectedRoute && (
                        <>
                          <p>Weight distributed across brackets from table</p>
                        </>
                      )}
                      {pricingModel === 'minExcess' && selectedRoute && (
                        <>
                          <p>Weight distributed across brackets from table</p>
                        </>
                      )}
                      <p className="total-calc">The Freight charge for the shipment is <strong>{formatPrice(calculatedTotal)}</strong>; additional charges are not included in this price.</p>
                    </>
                  ) : (
                    <p>Select a route and enter a weight to see the scenario calculation</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="formula-section">
          <div className="section-head">
            <h3>Model Summary</h3>
          </div>
          <table className="formula-table">
            <tbody>
              <tr>
                <td className="label">Model:</td>
                <td className="value">{activeModel?.name}</td>
              </tr>
              <tr>
                <td className="label">Formula:</td>
                <td className="value">{activeModel?.formula}</td>
              </tr>
              <tr>
                <td className="label">Sample:</td>
                <td className="value">
                  {(() => {
                    const weight = parseFloat(testWeight) || 0;

                    if (!selectedRoute || weight <= 0) {
                      return '—';
                    }

                    switch (pricingModel) {
                      case 'fixed':
                        return bracketInfo
                          ? `${testWeight} × ${formatPrice(bracketInfo.bracket.rate)}`
                          : '—';

                      case 'flat':
                        return bracketInfo
                          ? `Flat rate for ${testWeight}kg in ${bracketInfo.bracket.minWeight}-${bracketInfo.bracket.maxWeight} range`
                          : '—';

                      case 'cumulative': {
                        let remaining = weight;
                        let calc = [];
                        for (let bracket of selectedRoute.rates) {
                          const bracketSize = bracket.maxWeight - bracket.minWeight + 1;
                          const weightInBracket = Math.min(remaining, bracketSize);
                          if (weightInBracket > 0) {
                            calc.push(`(${weightInBracket} × ${formatPrice(bracket.rate)})`);
                            remaining -= weightInBracket;
                          }
                          if (remaining <= 0) break;
                        }
                        return calc.join(' + ');
                      }

                      case 'excess': {
                        const baseBracket = selectedRoute.rates[0];
                        const baseWeight = baseBracket.maxWeight;
                        const baseRate = baseBracket.rate;
                        const excessRate = selectedRoute.excessRate;
                        const excessWeight = Math.max(0, weight - baseWeight);
                        return excessWeight > 0
                          ? `(${baseWeight} × ${formatPrice(baseRate)}) + (${excessWeight} × ${formatPrice(excessRate)})`
                          : `(${baseWeight} × ${formatPrice(baseRate)})`;
                      }

                      case 'minFixed':
                        return bracketInfo
                          ? `Minimum rate for ${weight}kg in bracket`
                          : '—';

                      case 'minCumulative': {
                        let remaining = weight;
                        let calc = [];
                        for (let i = 0; i < selectedRoute.rates.length; i++) {
                          const bracket = selectedRoute.rates[i];
                          if (remaining <= 0) break;
                          const bracketSize = bracket.maxWeight - bracket.minWeight + 1;
                          const weightInBracket = Math.min(remaining, bracketSize);

                          if (i === 0) {
                            calc.push(`${formatPrice(bracket.rate)} (base)`);
                          } else if (weightInBracket > 0) {
                            calc.push(`(${weightInBracket} × ${formatPrice(bracket.rate)})`);
                          }
                          remaining -= weightInBracket;
                        }
                        return calc.join(' + ');
                      }

                      case 'minExcess': {
                        const baseBracket = selectedRoute.rates[0];
                        const baseRate = baseBracket.rate;
                        const excessRate = selectedRoute.excessRate;
                        const baseWeight = baseBracket.maxWeight;
                        const excessWeight = Math.max(0, weight - baseWeight);
                        return excessWeight > 0
                          ? `${formatPrice(baseRate)} (min) + (${excessWeight} × ${formatPrice(excessRate)})`
                          : `${formatPrice(baseRate)} (min)`;
                      }

                      default:
                        return '—';
                    }
                  })()}
                </td>
              </tr>
              <tr className="total-row">
                <td className="label">Total:</td>
                <td className="value total">{formatPrice(calculatedTotal)}</td>
              </tr>
            </tbody>
          </table>
        </section>
      </div>
    </div>
  );
}

export default RoutePricingTable;
