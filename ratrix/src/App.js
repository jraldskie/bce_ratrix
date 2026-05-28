import { useEffect, useState } from 'react';
import './App.css';
import RoutePricingTable from './components/RoutePricingTable';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import Footer from './components/Footer';
import SavedWorkspace from './components/SavedWorkspace';
import { loadSavedRates, persistSavedRates, upsertSavedRate } from './utils/savedRates';

const sidebarItems = [
  { label: 'Pricing Model', view: 'pricing', active: true },
  { label: 'Saved Workspace', view: 'about' },
];

function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeView, setActiveView] = useState('pricing');
  const [savedItems, setSavedItems] = useState(() => loadSavedRates());
  const [editingSnapshot, setEditingSnapshot] = useState(null);
  const [editRequestToken, setEditRequestToken] = useState(0);

  const toggleMenu = () => setMenuOpen(!menuOpen);
  const closeMenu = () => setMenuOpen(false);

  useEffect(() => {
    persistSavedRates(savedItems);
  }, [savedItems]);

  const handleNavigate = (view) => {
    setActiveView(view);
    closeMenu();
  };

  const handleSaveSnapshot = (snapshot) => {
    setSavedItems((currentItems) => upsertSavedRate(currentItems, snapshot));
  };

  const handleEditSavedItem = (item) => {
    setEditingSnapshot(item);
    setEditRequestToken((current) => current + 1);
    setActiveView('pricing');
    closeMenu();
  };

  return (
    <div className={`App ${menuOpen ? 'menu-open' : ''}`}>
      <Header menuOpen={menuOpen} toggleMenu={toggleMenu} />
      <Sidebar
        id="app-sidebar"
        menuOpen={menuOpen}
        toggleMenu={toggleMenu}
        items={sidebarItems.map((item) => ({
          ...item,
          active: item.view === activeView,
          onClick: () => handleNavigate(item.view),
        }))}
      />

      <main className="main-content">
        {activeView === 'pricing' ? (
          <RoutePricingTable
            onSaveSnapshot={handleSaveSnapshot}
            onOpenSavedItems={() => handleNavigate('about')}
            editingSnapshot={editingSnapshot}
            editRequestToken={editRequestToken}
            onEditingSnapshotApplied={() => setEditingSnapshot(null)}
          />
        ) : (
          <SavedWorkspace savedItems={savedItems} onEditItem={handleEditSavedItem} />
        )}
      </main>

      <Footer />
      
      {menuOpen && (
        <div className="backdrop" role="button" aria-hidden="false" onClick={closeMenu} />
      )}
    </div>
  );
}

export default App;
