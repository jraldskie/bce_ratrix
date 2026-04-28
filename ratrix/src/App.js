import { useState } from 'react';
import './App.css';
import RoutePricingTable from './components/RoutePricingTable';

function App() {
  const [menuOpen, setMenuOpen] = useState(false);

  const toggleMenu = () => {
    setMenuOpen(!menuOpen);
  };

  const closeMenu = () => {
    setMenuOpen(false);
  };

  return (
    <div className="App">
      {/* Header */}
      <header className="app-header">
        <div className="header-content">
          <button className="menu-toggle" onClick={toggleMenu} aria-label="Toggle menu">
            <span className="hamburger">
              <span></span>
              <span></span>
              <span></span>
            </span>
          </button>
          <h1 className="app-title">Ratrix Calculator</h1>
        </div>
      </header>

      {/* Sidebar Menu */}
      <nav className={`sidebar-menu ${menuOpen ? 'open' : ''}`}>
        <div className="menu-header">
          <h2>Menu</h2>
          <button className="close-menu" onClick={closeMenu}>×</button>
        </div>
        <ul className="menu-list">
          <li><a href="#pricing">Pricing Model</a></li>
          <li><a href="#about">About</a></li>
        </ul>
      </nav>

      {/* Overlay */}
      {menuOpen && <div className="menu-overlay" onClick={closeMenu}></div>}

      {/* Main Content */}
      <main className="main-content">
        <RoutePricingTable />
      </main>
    </div>
  );
}

export default App;
