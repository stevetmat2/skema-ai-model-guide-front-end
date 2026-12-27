// Derived values computed from the raw data: cost, energy and water per request,
// Azure availability and vendor ordering. Keeping them here means a change of
// method touches one file.
import { createContext, useContext } from 'react';

const AZURE = { openai: 'Yes', anthropic: 'Foundry', mistral: 'Foundry', deepseek: 'Foundry', google: 'No', alibaba: 'No' };

export function createGuide(data) {
  const std = data.meta.standardRequest;
  const tiers = Object.fromEntries(data.tiers.map((t) => [t.id, t]));
  const vendors = Object.fromEntries(data.vendors.map((v) => [v.id, v]));
  const audiences = Object.fromEntries(data.audiences.map((a) => [a.id, a]));

  const tier = (id) => tiers[id];
  const vendor = (id) => vendors[id];
  const isPriced = (m) => m.input != null;

  const cost = (m, tokensIn = std.in, tokensOut = std.out) =>
    (tokensIn * m.input + tokensOut * m.output) / 1e6;

  const energy = (m, tokensOut = std.out) => {
    const wh = tier(m.tier).energyWh;
    return wh == null ? null : (wh * tokensOut) / std.out;
  };

  const hosting = (m) => data.hosting[vendor(m.vendor).hosting];

  const water = (m, tokensOut = std.out) => {
    const wh = energy(m, tokensOut);
    return wh == null ? null : wh * hosting(m).waterTotal;
  };

  const onAzure = (m) =>
    m.tier === 'specialised' || (m.tier === 'local' && m.vendor !== 'openai') ? '—' : AZURE[m.vendor];

  const byPriority = (models, campus = 'default') => {
    const order = data.meta.vendorPriority[campus];
    return [...models].sort((a, b) => order.indexOf(a.vendor) - order.indexOf(b.vendor));
  };

  return {
    data, std, tier, vendor, audiences, isPriced, cost, energy, water, hosting, onAzure, byPriority,
    priced: data.models.filter(isPriced),
    reasoningFactor: data.meta.reasoningEnergyFactor,
  };
}

export const GuideContext = createContext(null);
export const useGuide = () => useContext(GuideContext);
