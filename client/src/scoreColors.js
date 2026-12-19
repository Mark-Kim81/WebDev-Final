const STORAGE_KEY = "activeRecallColorCutoffs";
export const DEFAULT_CUTOFFS = { yellowMin: 50, greenMin: 90 };

export function loadColorCutoffs() {
  const saved = localStorage.getItem(STORAGE_KEY);
  return saved ? JSON.parse(saved) : DEFAULT_CUTOFFS;
}

export function saveColorCutoffs(cutoffs) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(cutoffs));
}

export function getDeckColorClass(deck, cutoffs = DEFAULT_CUTOFFS) {
  if (deck.lastScore === null || deck.lastTotal === null || deck.lastTotal === 0) {
    return "";
  }
  const percent = (deck.lastScore / deck.lastTotal) * 100;
  if (percent < cutoffs.yellowMin) return "score-low";
  if (percent < cutoffs.greenMin) return "score-mid";
  return "score-high";
}
