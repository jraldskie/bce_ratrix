import React, { useState, useCallback, useMemo, useEffect, useRef } from 'react';
import Select, { components as RSComponents } from 'react-select';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPlus, faChevronDown, faChevronLeft, faChevronRight, faPlane, faTruck, faShip, faPen, faTrash, faFloppyDisk } from '@fortawesome/free-solid-svg-icons';
import { fetchPhilippinesLocations } from '../utils/locations';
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
import { createSavedRateId } from '../utils/savedRates';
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

const DEFAULT_FIXED_RATES = [
  { minWeight: 1, maxWeight: '', rate: '' },
];

const DEFAULT_MULTI_BRACKET_RATES = [
  { minWeight: '', maxWeight: '', rate: '' },
  { minWeight: '', maxWeight: '', rate: '' },
  { minWeight: '', maxWeight: '', rate: '' },
  { minWeight: '', maxWeight: '', rate: '' },
];

function RoutePricingTable({ onSaveSnapshot, onOpenSavedItems, editingSnapshot, editRequestToken, onEditingSnapshotApplied }) {
  // Small controlled input that displays a '0' when underlying value is empty,
  // but allows the user to Backspace/Delete to clear it.
  const RateInput = ({ value, step = '0.01', className, onChange, ...rest }) => {
    const [display, setDisplay] = useState(value === '' || value === undefined ? '0' : String(value));
    const [isFocused, setIsFocused] = useState(false);

    useEffect(() => {
      if (!isFocused) {
        setDisplay(value === '' || value === undefined ? '0' : String(value));
      }
    }, [value, isFocused]);

    const commitChange = (val) => {
      // propagate as string so parent handlers keep existing parsing logic
      onChange && onChange(val === '' ? '' : val);
    };

    return (
      <input
        type="text"
        inputMode="decimal"
        step={step}
        value={display}
        className={className}
        onFocus={() => {
          setIsFocused(true);
          if (display === '0' && (value === '' || value === undefined)) {
            // show an empty field for easier deletion
            setDisplay('');
          }
        }}
        onBlur={() => {
          setIsFocused(false);
          const trimmed = display.trim();
          if (trimmed === '') {
            commitChange('');
            return;
          }
          // validate numeric (allow decimals)
          const numeric = Number(trimmed);
          if (!isNaN(numeric)) {
            // keep original string form so parent parsing remains consistent
            commitChange(trimmed);
          } else {
            // revert to previous underlying value
            commitChange(value === '' || value === undefined ? '' : String(value));
            setDisplay(value === '' || value === undefined ? '0' : String(value));
          }
        }}
        onKeyDown={(e) => {
          if ((e.key === 'Backspace' || e.key === 'Delete') && display === '0') {
            // allow deletion to clear the cell
            setDisplay('');
            commitChange('');
            // don't preventDefault so caret behaviour remains natural
          }
        }}
        onChange={(e) => {
          // allow only digits and a single decimal point
          const v = e.target.value;
          if (v === '' || /^\d*(\.?\d*)?$/.test(v)) {
            setDisplay(v);
          }
        }}
        {...rest}
      />
    );
  };
  // Charge code edit state
  const [isEditingChargeCode, setIsEditingChargeCode] = useState(false);
  const [manualChargeCode, setManualChargeCode] = useState('');
  const chargeCodeInputRef = useRef(null);
  const [isCreateChargeCodeModalOpen, setIsCreateChargeCodeModalOpen] = useState(false);
  const [isConfirmCreateModalOpen, setIsConfirmCreateModalOpen] = useState(false);
  const [newChargeCodeName, setNewChargeCodeName] = useState('');
  const [pendingChargeCodeName, setPendingChargeCodeName] = useState('');
  // Configuration Panel State
  const [freightMode, setFreightMode] = useState('');
  const [serviceMode, setServiceMode] = useState('');
  const [chargeBasis, setChargeBasis] = useState('');
  const [isConfigCollapsed, setIsConfigCollapsed] = useState(false);
  const [isTableCreated, setIsTableCreated] = useState(false);

  // Pricing Model State
  const [pricingModel, setPricingModel] = useState('');
  const [routes, setRoutes] = useState([
    {
      id: 1,
      origin: '',
      destination: '',
      excessRate: '',
      rates: DEFAULT_FIXED_RATES.map((rate) => ({ ...rate })),
    },
  ]);

  const [selectedRouteId, setSelectedRouteId] = useState(1);
  const [testWeight, setTestWeight] = useState('');
  const [roundingMode, setRoundingMode] = useState('exact');
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(5);
  const [locations, setLocations] = useState([]);
  const [savedSnapshotId, setSavedSnapshotId] = useState(null);
  const [savedCreatedAt, setSavedCreatedAt] = useState(null);
  const [isSaveSuccessModalOpen, setIsSaveSuccessModalOpen] = useState(false);
  const isHydratingSnapshotRef = useRef(false);

  // Generate Charge Code
  const autoChargeCode = useMemo(() => {
    if (!freightMode || !serviceMode || !chargeBasis || !pricingModel) {
      return '---';
    }
    const freightModeCode = freightMode === 'air' ? 'Air' : freightMode === 'land' ? 'Land' : 'Sea';
    const serviceModeCode = serviceMode === 'port-to-port' ? 'P2P' 
      : serviceMode === 'port-to-door' ? 'P2D' 
      : serviceMode === 'door-to-port' ? 'D2P' 
      : 'D2D';
    const chargeBasisCode = chargeBasis === 'kilo' ? 'Kilo' : 'CBM';
    const pricingModelCode = 
      pricingModel === 'fixed' ? 'Fixed' 
      : pricingModel === 'flat' ? 'Flat'
      : pricingModel === 'cumulative' ? 'Cumulative'
      : pricingModel === 'minFixed' ? 'MinFixed'
      : pricingModel === 'minCumulative' ? 'MinCumulative'
      : pricingModel === 'excess' ? 'Excess'
      : pricingModel === 'minExcess' ? 'MinExcess'
      : 'Other';
    return `${freightModeCode}_${serviceModeCode}_${chargeBasisCode}_${pricingModelCode}`;
  }, [freightMode, serviceMode, chargeBasis, pricingModel]);

  // The charge code to display
  const chargeCode = isEditingChargeCode ? manualChargeCode : (manualChargeCode !== '' ? manualChargeCode : autoChargeCode);
  const isConfigurationComplete = Boolean(freightMode && serviceMode && chargeBasis && pricingModel);
  const canCreateChargeCode = Boolean(newChargeCodeName.trim() && isConfigurationComplete);

  // Focus input when editing
  useEffect(() => {
    if (isEditingChargeCode && chargeCodeInputRef.current) {
      chargeCodeInputRef.current.focus();
      chargeCodeInputRef.current.select();
    }
  }, [isEditingChargeCode]);

  // When config changes, reset manualChargeCode only if not editing and not set
  useEffect(() => {
    if (!isEditingChargeCode && manualChargeCode === '') {
      setManualChargeCode('');
    }
  }, [autoChargeCode, isEditingChargeCode, manualChargeCode]);

  // Require creating the table again whenever configuration changes.
  useEffect(() => {
    if (isHydratingSnapshotRef.current) {
      isHydratingSnapshotRef.current = false;
      return;
    }

    setIsTableCreated(false);
    setIsEditingChargeCode(false);
    setIsCreateChargeCodeModalOpen(false);
    setIsConfirmCreateModalOpen(false);
    setPendingChargeCodeName('');
  }, [freightMode, serviceMode, chargeBasis, pricingModel]);

  const handleOpenCreateChargeCodeModal = () => {
    setNewChargeCodeName(autoChargeCode === '---' ? '' : autoChargeCode);
    setIsCreateChargeCodeModalOpen(true);
    setIsEditingChargeCode(false);
  };

  const handleCreateChargeCode = () => {
    if (!canCreateChargeCode) {
      return;
    }
    const normalizedName = newChargeCodeName.trim();
    setPendingChargeCodeName(normalizedName);
    setIsCreateChargeCodeModalOpen(false);
    setIsConfirmCreateModalOpen(true);
  };

  const handleConfirmCreateChargeCode = () => {
    if (!pendingChargeCodeName) {
      return;
    }
    setManualChargeCode(pendingChargeCodeName);
    setIsTableCreated(true);
    setIsEditingChargeCode(false);
    setIsConfirmCreateModalOpen(false);
    setPendingChargeCodeName('');
  };

  const handleResetConfiguration = () => {
    setManualChargeCode('');
    setNewChargeCodeName('');
    setPendingChargeCodeName('');
    setIsEditingChargeCode(false);
    setIsCreateChargeCodeModalOpen(false);
    setIsConfirmCreateModalOpen(false);
    setIsTableCreated(false);
    setSavedSnapshotId(null);
    setSavedCreatedAt(null);

    setFreightMode('');
    setServiceMode('');
    setChargeBasis('');
    setPricingModel('');

    setRoutes([
      {
        id: 1,
        origin: '',
        destination: '',
        excessRate: '',
        rates: DEFAULT_FIXED_RATES.map((rate) => ({ ...rate })),
      },
    ]);
    setSelectedRouteId(1);
    setTestWeight('');
    setCurrentPage(1);
  };

  const hydrateSnapshot = useCallback((snapshot) => {
    if (!snapshot) {
      return;
    }

    isHydratingSnapshotRef.current = true;

    setFreightMode(snapshot.freightMode || '');
    setServiceMode(snapshot.serviceMode || '');
    setChargeBasis(snapshot.chargeBasis || '');
    setPricingModel(snapshot.pricingModel || '');
    setManualChargeCode(snapshot.chargeCode || snapshot.title || '');
    setNewChargeCodeName(snapshot.chargeCode || snapshot.title || '');
    setPendingChargeCodeName('');
    setIsEditingChargeCode(false);
    setIsCreateChargeCodeModalOpen(false);
    setIsConfirmCreateModalOpen(false);
    setIsSaveSuccessModalOpen(false);
    setIsTableCreated(true);
    setRoutes((snapshot.routes || []).length > 0
      ? snapshot.routes.map((route, routeIndex) => ({
          ...route,
          id: route.id ?? routeIndex + 1,
          rates: (route.rates || []).map((rate) => ({ ...rate })),
        }))
      : [{
          id: 1,
          origin: '',
          destination: '',
          excessRate: '',
          rates: DEFAULT_FIXED_RATES.map((rate) => ({ ...rate })),
        }]
    );
    setSelectedRouteId(snapshot.selectedRouteId || snapshot.routes?.[0]?.id || 1);
    setTestWeight(snapshot.testWeight || '');
    setRoundingMode(snapshot.roundingMode || 'exact');
    setRowsPerPage(snapshot.rowsPerPage || 5);
    setCurrentPage(snapshot.currentPage || 1);
    setSavedSnapshotId(snapshot.id || null);
    setSavedCreatedAt(snapshot.createdAt || snapshot.savedAt || new Date().toISOString());

    if (onEditingSnapshotApplied) {
      onEditingSnapshotApplied();
    }
  }, [onEditingSnapshotApplied]);

  const buildSnapshot = useCallback(() => {
    const freightModeLabel = freightMode === 'air' ? 'Air' : freightMode === 'land' ? 'Land' : 'Sea';
    const serviceModeLabel = serviceMode === 'port-to-port'
      ? 'Port to Port'
      : serviceMode === 'port-to-door'
        ? 'Port to Door'
        : serviceMode === 'door-to-port'
          ? 'Door to Port'
          : 'Door to Door';
    const chargeBasisLabel = chargeBasis === 'kilo' ? 'Kilo' : 'CBM';
    const pricingModelLabel = PRICING_MODELS.find((model) => model.id === pricingModel)?.name || 'Rate Table';

    return {
      id: savedSnapshotId || createSavedRateId(),
      title: chargeCode?.trim() || pricingModelLabel,
      chargeCode: chargeCode?.trim() || '',
      modelName: pricingModelLabel,
      freightMode,
      freightModeLabel,
      serviceMode,
      serviceModeLabel,
      chargeBasis,
      chargeBasisLabel,
      pricingModel,
      pricingModelLabel,
      routes: routes.map((route) => ({
        ...route,
        rates: route.rates.map((rate) => ({ ...rate })),
      })),
      selectedRouteId,
      testWeight,
      roundingMode,
      rowsPerPage,
      currentPage,
      createdAt: savedCreatedAt || new Date().toISOString(),
      savedAt: new Date().toISOString(),
    };
  }, [chargeCode, chargeBasis, currentPage, freightMode, pricingModel, routes, roundingMode, rowsPerPage, savedCreatedAt, selectedRouteId, serviceMode, testWeight, savedSnapshotId]);

  const isRouteComplete = useCallback((route) => {
    const hasBaseFields = Boolean(route.origin && route.destination);

    if (!hasBaseFields) {
      return false;
    }

    if (pricingModel === 'excess' || pricingModel === 'minExcess') {
      return Boolean(route.rates?.[0]?.maxWeight !== '' && route.rates?.[0]?.rate !== '' && route.excessRate !== '');
    }

    return route.rates?.every((rate) => rate.maxWeight !== '' && rate.rate !== '') ?? false;
  }, [pricingModel]);

  const canSaveCurrentTable = isTableCreated && isConfigurationComplete && routes.length > 0 && routes.every(isRouteComplete);

  const handleSaveCurrentTable = () => {
    if (!canSaveCurrentTable) {
      return;
    }

    const snapshot = buildSnapshot();
    setSavedSnapshotId(snapshot.id);
    setSavedCreatedAt(snapshot.createdAt);
    onSaveSnapshot?.(snapshot);
    setIsSaveSuccessModalOpen(true);
  };

  const totalPages = useMemo(
    () => Math.max(1, Math.ceil(routes.length / rowsPerPage)),
    [routes.length, rowsPerPage]
  );

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  useEffect(() => {
    let isMounted = true;

    const loadLocations = async () => {
      const fetchedLocations = await fetchPhilippinesLocations();
      if (isMounted) {
        setLocations(fetchedLocations);
      }
    };

    loadLocations();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (editingSnapshot) {
      hydrateSnapshot(editingSnapshot);
    }
  }, [editRequestToken, editingSnapshot, hydrateSnapshot]);

  const locationOptions = useMemo(() => locations.map(l => ({ value: l, label: l })), [locations]);
  const routeOptions = useMemo(() => routes.map(r => ({
    value: r.id,
    label: `${r.origin || '—'} → ${r.destination || '—'}`,
  })), [routes]);

  // Custom filter function for location search
  const filterOption = (option, inputValue) => {
    if (!inputValue) return true;
    return option.label.toLowerCase().startsWith(inputValue.toLowerCase());
  };

  const ChevronDownIcon = () => (
    <FontAwesomeIcon icon={faChevronDown} style={{ color: '#6e747d' }} />
  );

  const PlusIcon = () => (
    <FontAwesomeIcon icon={faPlus} className="btn-icon-svg" style={{ color: '#fff' }} />
  );

  const DropdownIndicator = (props) => (
    <RSComponents.DropdownIndicator {...props}>
      <ChevronDownIcon />
    </RSComponents.DropdownIndicator>
  );

  const paginatedRoutes = useMemo(() => {
    const start = (currentPage - 1) * rowsPerPage;
    return routes.slice(start, start + rowsPerPage);
  }, [routes, currentPage, rowsPerPage]);

  const visiblePageNumbers = useMemo(() => {
    if (totalPages <= 5) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }
    if (currentPage <= 3) {
      return [1, 2, 3, 'ellipsis', totalPages];
    }
    if (currentPage >= totalPages - 2) {
      return [1, 'ellipsis', totalPages - 2, totalPages - 1, totalPages];
    }
    return [1, 'ellipsis', currentPage - 1, currentPage, currentPage + 1, 'ellipsis', totalPages];
  }, [currentPage, totalPages]);

  const selectedRoute = useMemo(
    () => routes.find(r => r.id === selectedRouteId),
    [routes, selectedRouteId]
  );

  const shouldRoundOffWeight = roundingMode === 'round';

  const parsedWeight = useMemo(() => {
    if (!testWeight) return null;
    const parsedWeight = parseFloat(testWeight);
    if (isNaN(parsedWeight)) return null;
    return parsedWeight;
  }, [testWeight]);

  const computedWeight = useMemo(() => {
    if (parsedWeight === null) return null;
    return shouldRoundOffWeight ? Math.round(parsedWeight) : parsedWeight;
  }, [parsedWeight, shouldRoundOffWeight]);

  const bracketMatchWeight = useMemo(() => {
    if (parsedWeight === null) return null;
    return shouldRoundOffWeight ? Math.round(parsedWeight) : Math.floor(parsedWeight);
  }, [parsedWeight, shouldRoundOffWeight]);

  const bracketInfo = useMemo(() => {
    if (!selectedRoute || bracketMatchWeight === null) return null;

    const bracket = selectedRoute.rates.find(
      r => bracketMatchWeight >= r.minWeight && bracketMatchWeight <= r.maxWeight
    );

    return bracket ? { weight: bracketMatchWeight, bracket } : null;
  }, [selectedRoute, bracketMatchWeight]);

  const calculatedTotal = useMemo(() => {
    if (!selectedRoute || computedWeight === null) return 0;
    const weight = computedWeight;

    switch (pricingModel) {
      case 'fixed':
        if (!bracketInfo) return 0;
        return calculateFixedBracketPricing(weight, bracketInfo.bracket.rate);

      case 'flat':
        return calculateFlatBracketPricing(bracketMatchWeight, selectedRoute.rates, shouldRoundOffWeight);

      case 'cumulative':
        return calculateCumulativeBracketPricing(weight, selectedRoute.rates);

      case 'minFixed': {
        return calculateMinimumFixedBracketPricing(bracketMatchWeight, selectedRoute.rates, shouldRoundOffWeight);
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
  }, [selectedRoute, computedWeight, bracketMatchWeight, pricingModel, bracketInfo, shouldRoundOffWeight]);

  const activeModel = useMemo(
    () => PRICING_MODELS.find(model => model.id === pricingModel),
    [pricingModel]
  );

  const bracketColumnCount = (pricingModel === 'excess' || pricingModel === 'minExcess')
    ? 2
    : Math.max(routes[0]?.rates?.length || 0, 1);

  const addRow = useCallback(() => {
    const newId = Math.max(...routes.map(r => r.id), 0) + 1;
    const sourceRates = routes[0]?.rates?.length
      ? routes[0].rates
      : ((pricingModel === 'fixed' || pricingModel === 'excess' || pricingModel === 'minExcess') ? DEFAULT_FIXED_RATES : DEFAULT_MULTI_BRACKET_RATES);

    const newRoute = {
      id: newId,
      origin: '',
      destination: '',
      // default new rows to blank values so the table starts empty
      excessRate: '',
      // copy bracket ranges but reset the editable values to blank
      rates: sourceRates.map(r => ({
        ...r,
        minWeight: r.minWeight ?? '',
        maxWeight: r.maxWeight ?? '',
        rate: '',
      })),
    };

    setRoutes([...routes, newRoute]);
    setSelectedRouteId(newId);
    setCurrentPage(Math.ceil((routes.length + 1) / rowsPerPage));
  }, [routes, rowsPerPage, pricingModel]);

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
      route.id === id ? { ...route, [field]: field === 'excessRate' ? (value === '' ? '' : parseFloat(value) || 0) : value } : route
    ));
  }, [routes]);

  const updateRate = useCallback((id, rateIndex, field, value) => {
    setRoutes(routes.map(route => {
      if (route.id === id) {
        const newRates = [...route.rates];
        newRates[rateIndex] = {
          ...newRates[rateIndex],
          [field]: field === 'rate' ? (value === '' ? '' : parseFloat(value) || 0) : (value === '' ? '' : parseInt(value) || 0),
        };
        return { ...route, rates: newRates };
      }
      return route;
    }));
  }, [routes]);

  const addBreakweight = useCallback(() => {
    setRoutes(routes.map(route => {
      const lastRate = route.rates[route.rates.length - 1];
      const newMinWeight = lastRate.maxWeight === '' ? '' : lastRate.maxWeight + 1;
      const newMaxWeight = ''; // Open-ended, user can set later
      return {
        ...route,
        rates: [
          ...route.rates,
          {
            minWeight: newMinWeight,
            maxWeight: newMaxWeight,
            rate: '',
          },
        ],
      };
    }));
  }, [routes]);

  const deleteColumn = useCallback((columnIndex) => {
    if (pricingModel === 'excess' || pricingModel === 'minExcess') {
      return;
    }

    if ((routes[0]?.rates?.length || 0) <= 1) {
      return;
    }

    setRoutes(routes.map(route => {
      let newRates = route.rates.filter((_, idx) => idx !== columnIndex);
      
      // Cascade weights: if there's a column at the deleted position, update its minWeight
      if (columnIndex < newRates.length && columnIndex > 0) {
        const prevColumn = newRates[columnIndex - 1];
        if (prevColumn) {
          newRates[columnIndex] = {
            ...newRates[columnIndex],
            minWeight: prevColumn.maxWeight + 1,
          };
        }
      }
      
      return {
        ...route,
        rates: newRates,
      };
    }));
  }, [routes, pricingModel]);

  const updateBracket = useCallback((rateIndex, field, value) => {
    if (field === 'minWeight') {
      return;
    }

    setRoutes(routes.map(route => {
      const newRates = [...route.rates];
      const newValue = value === '' ? '' : parseInt(value, 10) || 0;
      
      newRates[rateIndex] = {
        ...newRates[rateIndex],
        [field]: newValue,
      };
      
      // If maxWeight is changed, cascade to next bracket's minWeight
      if (field === 'maxWeight' && newValue !== '' && rateIndex < newRates.length - 1) {
        newRates[rateIndex + 1] = {
          ...newRates[rateIndex + 1],
          minWeight: newValue + 1,
        };
      }
      
      return { ...route, rates: newRates };
    }));
  }, [routes]);

  return (
    <div className="route-pricing-container" id="pricing-workspace">
      {/* Title and Description above all */}
      <div className="pricing-header2">
        <div>
          <h1 className="pricing-title">{activeModel?.name || 'Bracket Pricing'}</h1>
        </div>
      </div>
      {/* Main Layout: Config + Table */}
      <div className="pricing-layout-wrapper">
        {/* LEFT PANEL: Configuration */}
        <div className={`config-panel ${isConfigCollapsed ? 'collapsed' : ''}`}>
          <div className="config-header">
            <h3>CONFIGURATION</h3>
            <button
              type="button"
              className="config-collapse-btn"
              aria-label={isConfigCollapsed ? 'Expand configuration' : 'Collapse configuration'}
              onClick={() => setIsConfigCollapsed(prev => !prev)}
            >
              <FontAwesomeIcon icon={isConfigCollapsed ? faChevronRight : faChevronLeft} />
            </button>
          </div>
          {/* Freight Mode */}
          <div className="config-section">
            <label className="config-label">Freight Mode:</label>
            <div className="freight-mode-buttons">
              <button
                className={`freight-icon-btn ${freightMode === 'air' ? 'active' : ''}`}
                onClick={() => setFreightMode('air')}
                title="Air Freight"
              >
                <FontAwesomeIcon icon={faPlane} className="freight-icon" />
                <span className="freight-label">Air</span>
              </button>
              <button
                className={`freight-icon-btn ${freightMode === 'land' ? 'active' : ''}`}
                onClick={() => setFreightMode('land')}
                title="Land Freight"
              >
                <FontAwesomeIcon icon={faTruck} className="freight-icon" />
                <span className="freight-label">Land</span>
              </button>
              <button
                className={`freight-icon-btn ${freightMode === 'sea' ? 'active' : ''}`}
                onClick={() => setFreightMode('sea')}
                title="Sea Freight"
              >
                <FontAwesomeIcon icon={faShip} className="freight-icon" />
                <span className="freight-label">Sea</span>
              </button>
            </div>
          </div>

          {/* Service Mode */}
          <div className="config-section">
            <label className="config-label">Service Mode:</label>
            <Select
              className="react-select-container config-select-dropdown"
              classNamePrefix="react-select"
              options={[
                { value: 'port-to-port', label: 'PORT TO PORT' },
                { value: 'port-to-door', label: 'PORT TO DOOR' },
                { value: 'door-to-port', label: 'DOOR TO PORT' },
                { value: 'door-to-door', label: 'DOOR TO DOOR' },
              ]}
              value={serviceMode ? { value: serviceMode, label: serviceMode.replace(/-/g, ' ').toUpperCase() } : null}
              onChange={opt => setServiceMode(opt ? opt.value : '')}
              placeholder="Select Service Mode"
              isClearable
              components={{ DropdownIndicator }}
              styles={{ menuPortal: base => ({ ...base, zIndex: 9999 }) }}
              menuPortalTarget={typeof document !== 'undefined' ? document.body : null}
              menuPosition="fixed"
            />
          </div>

          {/* Charge Basis */}
          <div className="config-section">
            <label className="config-label">Charge Basis:</label>
            <Select
              className="react-select-container config-select-dropdown"
              classNamePrefix="react-select"
              options={[
                { value: 'kilo', label: 'Kilo' },
                { value: 'cbm', label: 'CBM (Cubic Meter)' },
              ]}
              value={chargeBasis ? { value: chargeBasis, label: chargeBasis === 'kilo' ? 'Kilo' : 'CBM (Cubic Meter)' } : null}
              onChange={opt => setChargeBasis(opt ? opt.value : '')}
              placeholder="Select Charge Basis"
              isClearable
              components={{ DropdownIndicator }}
              styles={{ menuPortal: base => ({ ...base, zIndex: 9999 }) }}
              menuPortalTarget={typeof document !== 'undefined' ? document.body : null}
              menuPosition="fixed"
            />
          </div>

          {/* Charge Option (Pricing Model) */}
          <div className="config-section">
            <label className="config-label">Charge Option:</label>
            <Select
              className="react-select-container config-select-dropdown"
              classNamePrefix="react-select"
              options={PRICING_MODELS.map(model => ({ value: model.id, label: model.name }))}
              value={pricingModel ? PRICING_MODELS.map(model => ({ value: model.id, label: model.name })).find(opt => opt.value === pricingModel) : null}
              onChange={opt => setPricingModel(opt ? opt.value : '')}
              placeholder="Select Charge Option"
              isClearable
              components={{ DropdownIndicator }}
              styles={{ menuPortal: base => ({ ...base, zIndex: 9999 }) }}
              menuPortalTarget={typeof document !== 'undefined' ? document.body : null}
              menuPosition="fixed"
            />
          </div>

          {/* Charge Code */}
          <div className="config-section">
            <label className="config-label">Charge Code:</label>
            <div className="charge-code-display" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <input
                type="text"
                className="charge-code-input"
                value={isEditingChargeCode ? manualChargeCode : chargeCode}
                readOnly={!isEditingChargeCode || !isTableCreated}
                ref={chargeCodeInputRef}
                style={{ flex: 1, background: isEditingChargeCode ? '#fffbe6' : undefined, borderColor: isEditingChargeCode ? '#c99a25' : undefined }}
                onChange={e => setManualChargeCode(e.target.value)}
                onBlur={() => {
                  // Save only if not empty, else revert to auto
                  if (manualChargeCode.trim() !== '') {
                    setManualChargeCode(manualChargeCode.trim());
                  } else {
                    setManualChargeCode('');
                  }
                  setIsEditingChargeCode(false);
                }}
                onKeyDown={e => {
                  if (e.key === 'Enter') {
                    if (manualChargeCode.trim() !== '') {
                      setManualChargeCode(manualChargeCode.trim());
                    } else {
                      setManualChargeCode('');
                    }
                    setIsEditingChargeCode(false);
                  } else if (e.key === 'Escape') {
                    setIsEditingChargeCode(false);
                  }
                }}
              />
              {!isTableCreated && (
                <button
                  className="charge-code-action-btn"
                  title="Create table from this configuration"
                  type="button"
                  tabIndex={-1}
                  style={{ background: 'none', border: 'none', padding: 0, margin: 0, cursor: 'pointer', color: '#00A39D', fontSize: '1.25rem', display: 'flex', alignItems: 'center' }}
                  onClick={handleOpenCreateChargeCodeModal}
                >
                  <FontAwesomeIcon icon={faPlus} />
                </button>
              )}
              {isTableCreated && !isEditingChargeCode && (
                <button
                  className="charge-code-action-btn"
                  title="Edit Charge Code"
                  type="button"
                  tabIndex={-1}
                  style={{ background: 'none', border: 'none', padding: 0, margin: 0, cursor: 'pointer', color: '#bfc6d1', fontSize: '1.1rem', display: 'flex', alignItems: 'center' }}
                  onClick={() => {
                    setManualChargeCode(chargeCode === '---' ? '' : chargeCode);
                    setIsEditingChargeCode(true);
                  }}
                >
                  <FontAwesomeIcon icon={faPen} />
                </button>
              )}
              {isTableCreated && (
                <button
                  className="charge-code-action-btn"
                  title="Delete Charge Code"
                  type="button"
                  tabIndex={-1}
                  style={{ background: 'none', border: 'none', padding: 0, margin: 0, cursor: 'pointer', color: '#e57373', fontSize: '1.1rem', display: 'flex', alignItems: 'center' }}
                  onClick={() => {
                    handleResetConfiguration();
                    if (chargeCodeInputRef.current) chargeCodeInputRef.current.blur();
                  }}
                >
                  <FontAwesomeIcon icon={faTrash} />
                </button>
              )}
            </div>
            {!isConfigurationComplete && (
              <small style={{ color: '#7b8087' }}>Complete all configuration fields first.</small>
            )}
            {isConfigurationComplete && !isTableCreated && (
              <small style={{ color: '#7b8087' }}>Click + to create and show the table.</small>
            )}
          </div>
        </div>

        {/* RIGHT PANEL: Main Content */}
        <div className="content-panel">
          {isTableCreated ? (
            <>
          {/* 🔥 SECOND ROW: Controls + Buttons */}
          <div className="pricing-controls-row">
            <div className="pricing-controls">
              <div className="add-row-section">
                <button className="btn-add-row" onClick={addRow} aria-label="Add Row">
                  <PlusIcon />
                  <span>Add Route</span>
                </button>
                {pricingModel !== 'excess' && pricingModel !== 'minExcess' && (
                  <button className="btn-breakweight" onClick={addBreakweight} aria-label="Add Weight Column">
                    <PlusIcon />
                    <span>Add Weighted Column</span>
                  </button>
                )}
              </div>
              {/* Model selector moved to config panel */}
            </div>

            <div className="pricing-actions-right">
              <button
                type="button"
                className={`btn-save-table solid${canSaveCurrentTable ? '' : ' disabled'}`}
                onClick={handleSaveCurrentTable}
                disabled={!canSaveCurrentTable}
                title={canSaveCurrentTable ? 'Save this rate table' : 'Fill all fields before saving'}
              >
                <FontAwesomeIcon icon={faFloppyDisk} style={{ marginRight: 8, fontSize: '1.1em' }} />
                Save
              </button>
            </div>

          </div>

          <div className="pricing-table-wrapper">
            <table className="pricing-table">
              <thead>
                <tr>
                  <th className="th-origin" rowSpan={2}>Origin</th>
                  <th className="th-destination" rowSpan={2}>Destination</th>
                  <th className="th-model-group" colSpan={bracketColumnCount}>{activeModel?.name || 'Rate Table'}</th>
                  <th className="th-action" rowSpan={2}>Action</th>
                </tr>
                <tr>
                  {(pricingModel === 'excess' || pricingModel === 'minExcess') ? (
                    <>
                      <th className="th-bracket">
                        <div className="bracket-edit">
                            <input
                              type="number"
                              value={routes[0]?.rates[0]?.minWeight ?? ''}
                              readOnly
                              aria-readonly="true"
                              disabled
                              className="bracket-input"
                              title="Min weight"
                            />
                          <span className="bracket-dash">-</span>
                            <RateInput
                              value={routes[0]?.rates[0]?.maxWeight ?? ''}
                              onChange={(val) => updateBracket(0, 'maxWeight', val)}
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
                          <div className="bracket-header-content">
                            <div className="bracket-edit">
                              <input
                                type="number"
                                value={rate.minWeight === '' ? '' : rate.minWeight}
                                readOnly
                                aria-readonly="true"
                                disabled
                                className="bracket-input"
                                title="Min weight"
                              />
                              <span className="bracket-dash">-</span>
                              <RateInput
                                value={rate.maxWeight === '' ? '' : rate.maxWeight}
                                onChange={(val) => updateBracket(idx, 'maxWeight', val)}
                                className="bracket-input"
                                title="Max weight"
                              />
                            </div>
                            {routes[0]?.rates?.length > 1 && (
                              <button
                                className="btn-delete-bracket-column"
                                onClick={() => deleteColumn(idx)}
                                title="Delete this column"
                                type="button"
                              >
                                ×
                              </button>
                            )}
                          </div>
                        </th>
                      ))}
                    </>
                  )}
                </tr>
              </thead>
              <tbody>
                {paginatedRoutes.length > 0 ? paginatedRoutes.map((route) => (
                  <tr key={route.id} className="route-row">
                    <td className="td-origin">
                      <Select
                        className="react-select-container"
                        classNamePrefix="react-select"
                        options={locationOptions}
                        value={route.origin ? { value: route.origin, label: route.origin } : null}
                        onChange={(opt) => updateRoute(route.id, 'origin', opt ? opt.value : '')}
                        placeholder="Select Origin"
                        isClearable
                        isSearchable={true}
                        filterOption={filterOption}
                        menuPortalTarget={typeof document !== 'undefined' ? document.body : null}
                        styles={{ menuPortal: base => ({ ...base, zIndex: 9999 }) }}
                        menuPosition="fixed"
                        components={{ DropdownIndicator }}
                      />
                    </td>
                    <td className="td-destination">
                      <Select
                        className="react-select-container"
                        classNamePrefix="react-select"
                        options={locationOptions}
                        value={route.destination ? { value: route.destination, label: route.destination } : null}
                        onChange={(opt) => updateRoute(route.id, 'destination', opt ? opt.value : '')}
                        placeholder="Select Destination"
                        isClearable
                        isSearchable={true}
                        filterOption={filterOption}
                        menuPortalTarget={typeof document !== 'undefined' ? document.body : null}
                        styles={{ menuPortal: base => ({ ...base, zIndex: 9999 }) }}
                        menuPosition="fixed"
                        components={{ DropdownIndicator }}
                      />
                    </td>
                    {(pricingModel === 'excess' || pricingModel === 'minExcess') ? (
                      <>
                        <td className="td-rate">
                          <RateInput
                            step="0.01"
                            value={route.rates[0]?.rate === '' ? '' : route.rates[0]?.rate}
                            onChange={(val) => updateRate(route.id, 0, 'rate', val)}
                            className="rate-cell"
                          />
                        </td>
                        <td className="td-rate">
                          <RateInput
                            step="0.01"
                            value={route.excessRate === '' ? '' : route.excessRate}
                            onChange={(val) => updateRoute(route.id, 'excessRate', val)}
                            className="rate-cell"
                          />
                        </td>
                      </>
                    ) : (
                      <>
                        {route.rates.map((rate, rateIdx) => (
                          <td key={rateIdx} className="td-rate">
                            <RateInput
                              step="0.01"
                              value={rate.rate === '' ? '' : rate.rate}
                              onChange={(val) => updateRate(route.id, rateIdx, 'rate', val)}
                              className="rate-cell"
                            />
                          </td>
                        ))}
                      </>
                    )}
                    <td className="td-action">
                      <div className="row-actions">
                        <button
                          className="btn-action-danger"
                          onClick={() => deleteRow(route.id)}
                          disabled={routes.length === 1}
                          aria-label="Delete this route"
                          title="Delete this route"
                        >
                          <svg
                            className="trash-icon"
                            viewBox="0 0 24 24"
                            role="img"
                            aria-hidden="true"
                          >
                            <path
                              d="M9 3h6l1 2h4v2H4V5h4l1-2zm1 6h2v9h-2V9zm4 0h2v9h-2V9zM7 9h2v9H7V9z"
                              fill="currentColor"
                            />
                          </svg>
                        </button>
                      </div>
                    </td>
                  </tr>
                )) : (
                  <tr className="empty-row">
                    <td colSpan={pricingModel === 'excess' || pricingModel === 'minExcess' ? 6 : 7}>
                      No routes available.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="table-pagination">
            <button
              type="button"
              className="pagination-nav"
              onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
              aria-label="Previous page"
            >
              ‹
            </button>

            <div className="pagination-pages">
              {visiblePageNumbers.map((item, idx) =>
                item === 'ellipsis' ? (
                  <span key={`ellipsis-${idx}`} className="pagination-ellipsis">...</span>
                ) : (
                  <button
                    key={`page-${item}`}
                    type="button"
                    className={`pagination-page ${currentPage === item ? 'active' : ''}`}
                    onClick={() => setCurrentPage(item)}
                  >
                    {item}
                  </button>
                )
              )}
            </div>

            <button
              type="button"
              className="pagination-nav"
              onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
              disabled={currentPage === totalPages}
              aria-label="Next page"
            >
              ›
            </button>

            <label className="pagination-size" htmlFor="rows-per-page">
              <select
                id="rows-per-page"
                value={rowsPerPage}
                onChange={(e) => {
                  setRowsPerPage(parseInt(e.target.value, 10));
                  setCurrentPage(1);
                }}
              >
                <option value={5}>5 / page</option>
                <option value={10}>10 / page</option>
                <option value={20}>20 / page</option>
              </select>
            </label>
          </div>

          <div className="workspace-grid">
            <section className="scenario-section">
              <div className="section-head">
                <h3>Route Inputs</h3>
              </div>
              <div className="test-section">
                <div className="test-controls">
                  <div className="control-group">
                    <label>Select Route:</label>
                    <Select
                      className="react-select-container route-select-container"
                      classNamePrefix="react-select"
                      options={routeOptions}
                      value={routeOptions.find(o => o.value === selectedRouteId) || null}
                      onChange={(opt) => setSelectedRouteId(opt ? opt.value : null)}
                      placeholder="Select route"
                      components={{ DropdownIndicator }}
                      isClearable={false}
                      styles={{ menuPortal: base => ({ ...base, zIndex: 9999 }) }}
                      menuPortalTarget={typeof document !== 'undefined' ? document.body : null}
                      menuPosition="fixed"
                    />
                  </div>
                  <div className="control-group">
                    <label>Test Weight (kg):</label>
                    <input
                      type="number"
                      step="0.01"
                      value={testWeight}
                      onChange={(e) => setTestWeight(e.target.value)}
                      placeholder="Enter weight"
                      className="weight-input"
                    />
                  </div>
                  <div className="control-group">
                    <label>Computation Mode:</label>
                    <div className="rounding-options">
                      <label className={`rounding-option ${roundingMode === 'exact' ? 'active' : ''}`}>
                        <input
                          type="radio"
                          name="rounding-mode"
                          value="exact"
                          checked={roundingMode === 'exact'}
                          onChange={(e) => setRoundingMode(e.target.value)}
                        />
                        <span>Exact (No round off)</span>
                      </label>
                      <label className={`rounding-option ${roundingMode === 'round' ? 'active' : ''}`}>
                        <input
                          type="radio"
                          name="rounding-mode"
                          value="round"
                          checked={roundingMode === 'round'}
                          onChange={(e) => setRoundingMode(e.target.value)}
                        />
                        <span>Round off weight (.5 up, .4 down)</span>
                      </label>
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
                        const weight = computedWeight || 0;
                        const displayWeight = computedWeight ?? testWeight;

                        if (!selectedRoute || weight <= 0) {
                          return '—';
                        }

                        switch (pricingModel) {
                          case 'fixed':
                            return bracketInfo
                              ? `${displayWeight} × ${formatPrice(bracketInfo.bracket.rate)}`
                              : '—';

                          case 'flat':
                            return bracketInfo
                              ? `Flat rate for ${displayWeight}kg in ${bracketInfo.bracket.minWeight}-${bracketInfo.bracket.maxWeight} range`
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
            </>
          ) : (
            <div
              style={{
                minHeight: '56vh',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '100%',
                borderRadius: '16px',
                background: 'rgba(255,255,255,0.32)',
                border: '1px solid rgba(32, 41, 69, 0.09)',
              }}
            >
              <div
                style={{
                  width: 'min(520px, 90%)',
                  textAlign: 'center',
                  padding: '30px 24px',
                  borderRadius: '14px',
                  border: '1px dashed rgba(32, 41, 69, 0.2)',
                  background: 'rgba(255,255,255,0.58)',
                  color: '#4f5969',
                }}
              >
                <div style={{ fontSize: '2rem', lineHeight: 1, marginBottom: '10px', opacity: 0.72 }}>▦</div>
                <h3 style={{ margin: '0 0 8px', color: '#2d3648', fontSize: '1.5rem', fontWeight: 800 }}>
                  No Table Selected
                </h3>
                <p style={{ margin: 0, fontSize: '1rem', lineHeight: 1.45 }}>
                  {isConfigurationComplete
                    ? 'Click + beside Charge Code to create and show your table.'
                    : 'Complete Freight Mode, Service Mode, Charge Basis, and Charge Option first.'}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {isCreateChargeCodeModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Add new charge code"
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.42)',
            zIndex: 2000,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '16px',
          }}
        >
          <div
            style={{
              width: '100%',
              maxWidth: '420px',
              background: '#ffffff',
              borderRadius: '12px',
              border: '1px solid #E8EDF2',
              boxShadow: '0 18px 40px rgba(32, 41, 69, 0.24)',
              padding: '18px',
            }}
          >
            <h3 style={{ margin: '0 0 12px', color: '#202945', fontSize: '1rem', fontWeight: 800 }}>
              Add New Charge Code
            </h3>
            <label style={{ display: 'block', fontSize: '0.9rem', color: '#202945', marginBottom: '6px', fontWeight: 600 }}>
              Name
            </label>
            <input
              type="text"
              value={newChargeCodeName}
              onChange={(e) => setNewChargeCodeName(e.target.value)}
              placeholder="Enter charge code name"
              style={{
                width: '100%',
                height: '40px',
                border: '1px solid #a9afb6',
                borderRadius: '6px',
                padding: '0 12px',
                color: '#202945',
                fontSize: '0.92rem',
                marginBottom: '10px',
              }}
            />
            {!isConfigurationComplete && (
              <p style={{ margin: '0 0 12px', color: '#7b8087', fontSize: '0.82rem' }}>
                Complete configuration first before creating a charge code.
              </p>
            )}
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button
                type="button"
                onClick={() => {
                  setIsCreateChargeCodeModalOpen(false);
                }}
                style={{
                  height: '38px',
                  padding: '0 14px',
                  borderRadius: '6px',
                  border: '1px solid #c8d1dc',
                  background: '#ffffff',
                  color: '#596273',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleCreateChargeCode}
                disabled={!canCreateChargeCode}
                style={{
                  height: '38px',
                  padding: '0 14px',
                  borderRadius: '6px',
                  border: 'none',
                  background: canCreateChargeCode ? '#00A39D' : '#b7c0c8',
                  color: '#ffffff',
                  fontWeight: 700,
                  cursor: canCreateChargeCode ? 'pointer' : 'not-allowed',
                }}
              >
                Create
              </button>
            </div>
          </div>
        </div>
      )}

      {isConfirmCreateModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Confirm create table"
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.42)',
            zIndex: 2100,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '16px',
          }}
        >
          <div
            style={{
              width: '100%',
              maxWidth: '420px',
              background: '#ffffff',
              borderRadius: '12px',
              border: '1px solid #E8EDF2',
              boxShadow: '0 18px 40px rgba(32, 41, 69, 0.24)',
              padding: '18px',
              color: '#202945',
            }}
          >
            <h3 style={{ margin: '0 0 12px', color: '#202945', fontSize: '1rem', fontWeight: 800 }}>
              Create Table?
            </h3>
            <p style={{ margin: '0 0 14px', color: '#596273', fontSize: '0.92rem', lineHeight: 1.45 }}>
              You are about to create "{pendingChargeCodeName}".
            </p>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button
                type="button"
                onClick={() => {
                  setIsConfirmCreateModalOpen(false);
                }}
                style={{
                  height: '38px',
                  padding: '0 14px',
                  borderRadius: '6px',
                  border: '1px solid #c8d1dc',
                  background: '#ffffff',
                  color: '#596273',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmCreateChargeCode}
                style={{
                  height: '38px',
                  padding: '0 14px',
                  borderRadius: '6px',
                  border: 'none',
                  background: '#00A39D',
                  color: '#ffffff',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                Yes, Create
              </button>
            </div>
          </div>
        </div>
      )}

      {isSaveSuccessModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Saved successfully"
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.42)',
            zIndex: 2150,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '16px',
          }}
        >
          <div
            style={{
              width: '100%',
              maxWidth: '440px',
              background: '#ffffff',
              borderRadius: '14px',
              border: '1px solid #E8EDF2',
              boxShadow: '0 18px 40px rgba(32, 41, 69, 0.24)',
              padding: '20px',
            }}
          >
            <h3 style={{ margin: '0 0 10px', color: '#202945', fontSize: '1.05rem', fontWeight: 800 }}>
              Successfully saved
            </h3>
            <p style={{ margin: '0 0 18px', color: '#596273', fontSize: '0.94rem', lineHeight: 1.5 }}>
              Your pricing table has been stored in the saved items page.
            </p>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={() => setIsSaveSuccessModalOpen(false)}
                style={{
                  height: '40px',
                  padding: '0 14px',
                  borderRadius: '8px',
                  border: '1px solid #c8d1dc',
                  background: '#ffffff',
                  color: '#596273',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Keep Editing
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsSaveSuccessModalOpen(false);
                  onOpenSavedItems?.();
                }}
                style={{
                  height: '40px',
                  padding: '0 14px',
                  borderRadius: '8px',
                  border: 'none',
                  background: '#00A39D',
                  color: '#ffffff',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                View Saved Items
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default RoutePricingTable;
