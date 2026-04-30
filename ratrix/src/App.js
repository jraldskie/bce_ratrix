import { useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faChartPie,
  faCircleInfo,
  faCalculator,
  faMoon,
  faBarsStaggered,
  faChevronLeft,
} from '@fortawesome/free-solid-svg-icons';
import './App.css';
import RoutePricingTable from './components/RoutePricingTable';

const sidebarItems = [
  {
    label: 'Pricing Model',
    icon: faChartPie,
    href: '#pricing-workspace',
    active: true,
  },
  {
    label: 'About',
    icon: faCircleInfo,
    href: '#pricing-workspace',
  },
];

function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuToggleIcon = menuOpen ? faChevronLeft : faBarsStaggered;

  const toggleMenu = () => {
    setMenuOpen(!menuOpen);
  };
  
  const closeMenu = () => {
    setMenuOpen(false);
  };

  return (
    <div className={`App ${menuOpen ? 'menu-open' : ''}`}>
      <header className="app-header">
        <div className="header-content">
          <button
            className="menu-toggle mobile-toggle"
            onClick={toggleMenu}
            aria-label="Toggle sidebar"
            aria-expanded={menuOpen}
            aria-controls="app-sidebar"
          >
            <FontAwesomeIcon icon={menuToggleIcon} className="menu-toggle-icon" />
          </button>
          <div className="brand-lockup">
            <span className="brand-icon" aria-hidden="true">
              <FontAwesomeIcon icon={faCalculator} />
            </span>
            <div className="brand-copy">
              <span className="brand-eyebrow">Boss Cargo Express</span>
              <h1 className="app-title">Ratrix Calculator</h1>
            </div>
          </div>
          <div className="header-actions">
            <button
              className="darkmode-button"
              aria-label="Dark mode (no-op)"
              title="Dark mode (no-op)"
            >
              <FontAwesomeIcon icon={faMoon} className="darkmode-icon" />
            </button>
          </div>
        </div>
      </header>

      <nav
        id="app-sidebar"
        className={`sidebar-menu ${menuOpen ? 'open' : ''}`}
        aria-label="Pricing models"
      >
        <div className="menu-header">
          <h2>Menu</h2>
          <button
            className="menu-toggle sidebar-toggle"
            onClick={toggleMenu}
            aria-label="Toggle sidebar"
            aria-expanded={menuOpen}
            aria-controls="app-sidebar"
          >
            <FontAwesomeIcon icon={menuToggleIcon} className="menu-toggle-icon" />
          </button>
        </div>
        <ul className="menu-list">
          {sidebarItems.map((item) => (
            <li key={item.label}>
              <a
                href={item.href}
                title={item.label}
                aria-label={item.label}
                aria-current={item.active ? 'page' : undefined}
                className={item.active ? 'active' : ''}
              >
                <span className="menu-item-icon" aria-hidden="true">
                  <FontAwesomeIcon icon={item.icon} />
                </span>
                <span className="menu-item-label">{item.label}</span>
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <main className="main-content">
        <RoutePricingTable />
      </main>

      <footer className="app-footer">
        Boss Cargo Express - Ratrix Calculator © 2026
      </footer>
      
      {menuOpen && (
        <div
          className="backdrop"
          role="button"
          aria-hidden="false"
          onClick={closeMenu}
        />
      )}
    </div>
  );
}

export default App;
