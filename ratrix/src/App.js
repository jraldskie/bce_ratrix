import { useState } from 'react';
import './App.css';
import RoutePricingTable from './components/RoutePricingTable';

const sidebarItems = [
  'Pricing Model',
  'About',
];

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
      <header className="app-header">
        <div className="header-content">
          <button className="menu-toggle" onClick={toggleMenu} aria-label="Toggle menu">
            <span className="hamburger">
              <span></span>
              <span></span>
              <span></span>
            </span>
          </button>
          <div className="brand-lockup">
            <div className="brand-copy">
              <span className="brand-eyebrow">Boss Cargo Express</span>
              <h1 className="app-title">Ratrix Calculator</h1>
            </div>
          </div>
        </div>
      </header>

      <nav className={`sidebar-menu ${menuOpen ? 'open' : ''}`} aria-label="Pricing models">
        <div className="menu-header">
          <h2>Menu</h2>
          <button className="close-menu" onClick={closeMenu} aria-label="Close menu">×</button>
        </div>
        <ul className="menu-list">
          {sidebarItems.map((item) => (
            <li key={item}>
              <a href="#pricing-workspace">{item}</a>
            </li>
          ))}
        </ul>
      </nav>

      {menuOpen && <div className="menu-overlay" onClick={closeMenu}></div>}

      <main className="main-content">
        <RoutePricingTable />
      </main>

      <footer className="app-footer">
        Boss Cargo Express - Ratrix Calculator © 2026
      </footer>
    </div>
  );
}

export default App;
