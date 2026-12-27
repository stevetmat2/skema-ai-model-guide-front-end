import { useGuide } from '../lib/guide.js';

export function tierHint(t) {
  return (
    `${t.short}. Fits: ${t.fits.toLowerCase()}.` +
    (t.id === 'none' ? '' : ` Price: ${t.band}.`) +
    (t.energyWh ? ` About ${t.energyWh} Wh per request.` : '')
  );
}

export default function TierChip({ id, label }) {
  const { tier } = useGuide();
  const t = tier(id);
  return (
    <span className={`chip t-${id}`} data-hint-title={t.name} data-hint={tierHint(t)}>
      <i />
      {label ?? t.name}
    </span>
  );
}
