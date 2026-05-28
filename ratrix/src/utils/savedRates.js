const STORAGE_KEY = 'ratrix.savedRates';

export function createSavedRateId() {
  return `saved-${Date.now()}-${Math.random().toString(16).slice(2, 8)}`;
}

export function loadSavedRates() {
  if (typeof window === 'undefined') {
    return [];
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return [];
    }

    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    return [];
  }
}

export function persistSavedRates(items) {
  if (typeof window === 'undefined') {
    return;
  }

  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

export function upsertSavedRate(items, nextItem) {
  const nextItems = [nextItem, ...items.filter((item) => item.id !== nextItem.id)];
  persistSavedRates(nextItems);
  return nextItems;
}

export function removeSavedRate(items, id) {
  const nextItems = items.filter((item) => item.id !== id);
  persistSavedRates(nextItems);
  return nextItems;
}

export function formatSavedRateDate(value) {
  if (!value) {
    return 'Recently saved';
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return 'Recently saved';
  }

  return date.toLocaleString();
}