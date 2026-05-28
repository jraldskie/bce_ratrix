import React from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faChartPie, faCircleInfo, faChevronLeft, faBarsStaggered } from '@fortawesome/free-solid-svg-icons';
import '../styles/Sidebar.css';

export default function Sidebar({ id = 'app-sidebar', menuOpen, toggleMenu, items = [] }) {
  const menuToggleIcon = menuOpen ? faChevronLeft : faBarsStaggered;

  return (
    <nav id={id} className={`sidebar-menu ${menuOpen ? 'open' : ''}`} aria-label="Pricing models">
      <div className="menu-header">
        <h2>Menu</h2>
        <button
          className="menu-toggle sidebar-toggle"
          onClick={toggleMenu}
          aria-label="Toggle sidebar"
          aria-expanded={menuOpen}
          aria-controls={id}
        >
          <FontAwesomeIcon icon={menuToggleIcon} className="menu-toggle-icon" />
        </button>
      </div>
      <ul className="menu-list">
        {items.map((item) => (
          <li key={item.label}>
            <button
              type="button"
              title={item.label}
              aria-label={item.label}
              aria-current={item.active ? 'page' : undefined}
              className={`menu-item-button ${item.active ? 'active' : ''}`}
              onClick={item.onClick}
            >
              <span className="menu-item-icon" aria-hidden="true">
                {/* Fallback icons based on label */}
                <FontAwesomeIcon icon={item.label === 'About' ? faCircleInfo : faChartPie} />
              </span>
              <span className="menu-item-label">{item.label}</span>
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );
}
