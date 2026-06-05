import React from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCalculator, faMoon, faSun, faBarsStaggered, faChevronLeft } from '@fortawesome/free-solid-svg-icons';
import { useTheme } from '../contexts/ThemeContext';
import '../styles/Header.css';

export default function Header({ menuOpen, toggleMenu }) {
  const { isDarkMode, toggleDarkMode } = useTheme();
  const menuToggleIcon = menuOpen ? faChevronLeft : faBarsStaggered;

  return (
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
            onClick={toggleDarkMode}
            aria-label={isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            title={isDarkMode ? 'Light Mode' : 'Dark Mode'}
          >
            <FontAwesomeIcon icon={isDarkMode ? faSun : faMoon} className="darkmode-icon" />
          </button>
        </div>
      </div>
    </header>
  );
}
