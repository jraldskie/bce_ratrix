import { useMemo, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faClock, faEye, faPenToSquare, faFolderOpen, faLayerGroup } from '@fortawesome/free-solid-svg-icons';
import '../styles/SavedWorkspace.css';
import { formatSavedRateDate } from '../utils/savedRates';

function SavedWorkspace({ savedItems = [], onEditItem }) {
  const [activeItem, setActiveItem] = useState(null);

  const sortedItems = useMemo(() => {
    return [...savedItems].sort((left, right) => {
      const leftTime = new Date(left.savedAt || 0).getTime();
      const rightTime = new Date(right.savedAt || 0).getTime();
      return rightTime - leftTime;
    });
  }, [savedItems]);

  const closeModal = () => setActiveItem(null);

  return (
    <section className="about-section">
      <div className="about-hero">
        <div className="about-hero-left">
          <span className="about-kicker">SAVED WORKSPACE</span>
          <h2 className="about-heading">Saved Workspace</h2>
          <p className="about-sub">Here you can review the rate tables you already saved, open a quick preview, or jump back to edit a record.</p>
        </div>
        <div className="about-summary-card">
          <FontAwesomeIcon icon={faLayerGroup} className="about-summary-icon" />
          <strong>{sortedItems.length}</strong>
          <span>saved entries</span>
        </div>
      </div>

      {sortedItems.length === 0 ? (
        <div className="about-empty-state">
          <FontAwesomeIcon icon={faFolderOpen} className="about-empty-icon" />
          <h3>No saved content yet</h3>
          <p>Complete a pricing table, tap Save on the right side, and it will appear here.</p>
        </div>
      ) : (
        <div className="about-list">
          {sortedItems.map((item) => (
            <article className="about-item-card" key={item.id}>
              <div className="about-item-main">
                <div className="about-item-title-row">
                  <div className="about-item-title">
                    <h3 className="about-item-name">{item.chargeCode || item.title || 'Untitled rate table'}</h3>
                    <p className="about-item-sub">{item.modelName || 'Rate table snapshot'}</p>
                  </div>
                  <div className="about-item-meta">
                    <FontAwesomeIcon icon={faClock} />
                    <span className="about-item-date">{formatSavedRateDate(item.savedAt)}</span>
                  </div>
                </div>

                <div className="about-badges">
                  <span>{item.freightModeLabel || 'Freight'}</span>
                  <span>{item.serviceModeLabel || 'Service'}</span>
                  <span>{item.chargeBasisLabel || 'Basis'}</span>
                  <span>{item.pricingModelLabel || 'Model'}</span>
                  <span>{item.routes?.length || 0} routes</span>
                </div>
              </div>

              <div className="about-item-actions">
                <button type="button" className="about-action-btn ghost" onClick={() => setActiveItem(item)}>
                  <FontAwesomeIcon icon={faEye} />
                  <span>View</span>
                </button>
                <button type="button" className="about-action-btn solid" onClick={() => onEditItem?.(item)}>
                  <FontAwesomeIcon icon={faPenToSquare} />
                  <span>Edit</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {activeItem && (
        <div className="about-modal-backdrop" role="dialog" aria-modal="true" aria-label="Saved rate details">
          <div className="about-modal-card">
            <div className="about-modal-header">
              <div>
                <span className="about-kicker">Preview</span>
                <h3>{activeItem.chargeCode || activeItem.title || 'Saved rate table'}</h3>
              </div>
              <button type="button" className="about-modal-close" onClick={closeModal} aria-label="Close preview">
                ×
              </button>
            </div>

            <div className="about-modal-grid">
              <div>
                <span>Freight mode</span>
                <strong>{activeItem.freightModeLabel || '—'}</strong>
              </div>
              <div>
                <span>Service mode</span>
                <strong>{activeItem.serviceModeLabel || '—'}</strong>
              </div>
              <div>
                <span>Charge basis</span>
                <strong>{activeItem.chargeBasisLabel || '—'}</strong>
              </div>
              <div>
                <span>Charge option</span>
                <strong>{activeItem.pricingModelLabel || '—'}</strong>
              </div>
            </div>

            <div className="about-modal-section">
              <h4>Route rows</h4>
              <div className="about-route-list">
                {(activeItem.routes || []).map((route) => (
                  <div className="about-route-row" key={route.id}>
                    <strong>{route.origin || 'Origin'} to {route.destination || 'Destination'}</strong>
                    <span>{route.rates?.length || 0} brackets</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="about-modal-footer">
              <button type="button" className="about-action-btn ghost" onClick={closeModal}>Close</button>
              <button
                type="button"
                className="about-action-btn solid"
                onClick={() => {
                  onEditItem?.(activeItem);
                  closeModal();
                }}
              >
                Edit this item
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export default SavedWorkspace;
