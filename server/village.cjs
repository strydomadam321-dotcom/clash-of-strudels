// What a village must look like before the server keeps it or shows any of it to another player.
// Unknown extra fields are allowed so a game update never locks people out of saving; the fields other code
// relies on must have the right kind of value, and no text anywhere may contain markup.
'use strict';

// Kept in step with BUILDINGS in js/game.js (checked by development-tests/test-village-checks.mjs).
const BUILDING_TYPES = new Set(['cottage', 'builderhut', 'townhall', 'goldmine', 'elixir', 'storage', 'barracks', 'archerlodge', 'gianthall', 'cannon', 'archertower', 'wall']);
const TROOP_TYPES = new Set(['warrior', 'archer', 'giant']);

const isObject = v => !!v && typeof v === 'object' && !Array.isArray(v);
// A missing number is saved as null by JSON, so both count as "not set".
const numberOrUnset = v => v === undefined || v === null || Number.isFinite(v);
const levelOk = v => v === undefined || v === null || (Number.isInteger(v) && v >= 1 && v <= 10);
const shortText = (v, max) => typeof v === 'string' && v.length > 0 && v.length <= max;

function cleanText(value, depth) {
  if (typeof value === 'string') return value.length <= 400 && !/[<>]/.test(value);
  if (value === null || typeof value !== 'object') return true;
  if (depth > 8) return false;
  return Object.entries(value).every(([key, v]) => cleanText(key, depth + 1) && cleanText(v, depth + 1));
}

function buildingOk(b) {
  return isObject(b) && shortText(b.id, 80) && BUILDING_TYPES.has(b.type) && levelOk(b.level) && levelOk(b.populationLevel) &&
    ['x', 'y'].every(k => numberOrUnset(b[k]) && Math.abs(b[k] || 0) <= 200) &&
    ['hp', 'stored', 'paid', 'constructingStartedAt', 'constructingUntil', 'upgradingStartedAt', 'upgradingUntil', 'completedAt', 'demolishAt', 'upgradePaidGold'].every(k => numberOrUnset(b[k]));
}

function validateVillage(state) {
  if (!isObject(state)) return null;
  if (state.version !== 3) return null;
  for (const k of ['gold', 'elixir', 'gems', 'trophies', 'bankGold']) if (state[k] !== undefined && !(Number.isFinite(state[k]) && state[k] >= 0 && state[k] <= 1e9)) return null;
  for (const k of ['tutorial', 'level', 'xp', 'savedAt', 'avatar', 'raidSeq', 'arrivalProgress', 'recoveryProgress', 'legacyHousing']) if (!numberOrUnset(state[k])) return null;
  if (!Array.isArray(state.buildings) || state.buildings.length > 400 || !state.buildings.every(buildingOk)) return null;
  if (state.citizens !== undefined && (!Array.isArray(state.citizens) || state.citizens.length > 300 ||
    !state.citizens.every(c => isObject(c) && shortText(c.id, 80) && (c.job === undefined || c.job === null || typeof c.job === 'string')))) return null;
  if (state.army !== undefined && (!isObject(state.army) || ![...TROOP_TYPES].every(k => numberOrUnset(state.army[k]) && Math.abs(state.army[k] || 0) <= 1e5))) return null;
  if (state.queue !== undefined && (!Array.isArray(state.queue) || state.queue.length > 500 ||
    !state.queue.every(q => isObject(q) && TROOP_TYPES.has(q.type) && numberOrUnset(q.readyAt)))) return null;
  for (const k of ['jobQueue', 'quests']) if (state[k] !== undefined && (!Array.isArray(state[k]) || state[k].length > 500)) return null;
  for (const k of ['stats', 'supplies', 'camps', 'completed', 'raidVisits', 'settings']) if (state[k] !== undefined && state[k] !== null && !isObject(state[k])) return null;
  if (state.name !== undefined && !(typeof state.name === 'string' && state.name.length <= 60)) return null;
  if (!cleanText(state, 0)) return null;
  const copy = JSON.parse(JSON.stringify(state)); delete copy.account; return copy;
}

module.exports = { validateVillage, BUILDING_TYPES };
