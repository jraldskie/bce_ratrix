import { useState } from 'react';
import './App.css';
import RoutePricingTable from './components/RoutePricingTable';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import Footer from './components/Footer';

const sidebarItems = [
  { label: 'Pricing Model', href: '#pricing-workspace', active: true },
  { label: 'About', href: '#pricing-workspace' },
];

function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const toggleMenu = () => setMenuOpen(!menuOpen);
  const closeMenu = () => setMenuOpen(false);

  return (
    <div className={`App ${menuOpen ? 'menu-open' : ''}`}>
      <Header menuOpen={menuOpen} toggleMenu={toggleMenu} />
      <Sidebar id="app-sidebar" menuOpen={menuOpen} toggleMenu={toggleMenu} items={sidebarItems} />

      <main className="main-content">
        <RoutePricingTable />
      </main>

      <Footer />
      
      {menuOpen && (
        <div className="backdrop" role="button" aria-hidden="false" onClick={closeMenu} />
      )}
    </div>
  );
}

export default App;
