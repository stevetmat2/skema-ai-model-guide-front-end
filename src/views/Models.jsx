import { useState } from 'react';
import { useGuide } from '../lib/guide.js';
import { money, small, big, ratio, WEIGHTS, WEIGHTS_HINT } from '../lib/format.js';
import TierChip from '../components/TierChip.jsx';
import ExternalLink from '../components/ExternalLink.jsx';

const TOKENS = ['The', ' smallest', ' model', ' that', ' does', ' the', ' job', '.'];

const COLUMNS = [
  { key: 'name', label: 'Model' },
  { key: 'tier', label: 'Tier', hint: 'Hover a tier label to see what it covers. Click to sort.' },
  { key: 'input', label: 'Input', right: true, hint: 'Price in US dollars for one million tokens sent to the model: your question, pasted documents and the earlier conversation.' },
  { key: 'output', label: 'Output', hint: 'Price in US dollars for one million tokens written by the model, hidden reasoning included.' },
  { key: 'cost', label: 'Per request', right: true, hint: 'Cost of one standard request: 1,000 tokens in (about 750 words) and 500 tokens out (about 375 words).' },
  { key: 'energy', label: 'Energy', right: true, hint: 'Estimated electricity for one standard request, by model class. Uncertain by at least a factor of three.' },
  { key: 'water', label: 'Water', right: true, hint: 'Estimated water for one standard request: cooling on site plus the water used to generate the electricity.' },
];

function TokenPrimer() {
  return (
    <div className="panel tokens">
      <h3>What a token is, and what a price means</h3>
      <div>
        <div className="tk">
          {TOKENS.map((tok, i) => (
            <span key={i} data-hint={`Token ${i + 1} of ${TOKENS.length}. Each token is billed and costs one pass through the model when written.`}>{tok}</span>
          ))}
        </div>
        <p>Models read and write tokens, which are pieces of words. One token is about four characters, or three quarters of an English word. 100 tokens are about 75 words.</p>
        <p><b>Input tokens</b> are everything you send: your question, any pasted document and the whole earlier conversation. <b>Output tokens</b> are what the model writes, including hidden reasoning. Output costs 3 to 8 times more.</p>
      </div>
      <div>
        <p><b>The standard request</b> used on this page is 1,000 tokens in (about a page and a half) and 500 tokens out (about three quarters of a page).</p>
        <p>Cost of a request = (input tokens × input price + output tokens × output price) ÷ 1,000,000. At $2 in and $10 out, the standard request costs $0.007.</p>
        <p>One page of text is about 650 tokens. A ten-page case is about 6,500. A 100-page thesis is about 65,000.</p>
      </div>
    </div>
  );
}

export default function Models() {
  const g = useGuide();
  const { data } = g;
  const [vendor, setVendor] = useState('');
  const [tier, setTier] = useState('');
  const [avail, setAvail] = useState('');
  const [openOnly, setOpenOnly] = useState(false);
  const [sort, setSort] = useState({ key: 'output', dir: -1 });
  const [picked, setPicked] = useState(['gpt-6-3-astra', 'gpt-6-luna', 'deepseek-v4-1-flash']);

  const sortValue = (m) => {
    switch (sort.key) {
      case 'tier': return g.tier(m.tier).order;
      case 'cost': return g.isPriced(m) ? g.cost(m) : null;
      case 'energy': return g.energy(m);
      case 'water': return g.water(m);
      default: return m[sort.key];
    }
  };

  const list = data.models
    .filter(
      (m) =>
        (!vendor || m.vendor === vendor) &&
        (!tier || m.tier === tier) &&
        (!openOnly || m.weights === 'open') &&
        (!avail || (avail === 'azure' ? !['No', '—'].includes(g.onAzure(m)) : g.vendor(m.vendor).china))
    )
    .sort((a, b) => {
      const x = sortValue(a), y = sortValue(b);
      if (x == null) return 1;
      if (y == null) return -1;
      return (x > y ? 1 : x < y ? -1 : 0) * sort.dir;
    });

  const maxOut = Math.max(...g.priced.map((m) => m.output));
  const toggleSort = (key) => setSort((s) => ({ key, dir: s.key === key ? -s.dir : 1 }));
  const togglePick = (id) =>
    setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : p.length >= 3 ? p : [...p, id]));

  const compared = data.models.filter((m) => picked.includes(m.id));
  const base = compared.length ? Math.min(...compared.map((m) => g.cost(m))) : 1;

  return (
    <>
      <span className="rule" />
      <h2>Models</h2>
      <p className="lead">Prices are in US dollars per million tokens. Cost, energy and water are for one standard request: 1,000 tokens in and 500 tokens out.</p>
      <TokenPrimer />

      <div className="bar">
        <label className="f">Vendor
          <select id="m-vendor" value={vendor} onChange={(e) => setVendor(e.target.value)}>
            <option value="">All vendors</option>
            {data.vendors.map((v) => <option key={v.id} value={v.id}>{v.name}</option>)}
          </select>
        </label>
        <label className="f">Tier
          <select id="m-tier" value={tier} onChange={(e) => setTier(e.target.value)}>
            <option value="">All tiers</option>
            {data.tiers.filter((t) => t.id !== 'none').map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
          </select>
        </label>
        <label className="f">Available
          <select id="m-avail" value={avail} onChange={(e) => setAvail(e.target.value)}>
            <option value="">Anywhere</option>
            <option value="azure">On Azure</option>
            <option value="china">In mainland China</option>
          </select>
        </label>
        <label className="f" style={{ flex: '0 0 auto' }}>
          <input type="checkbox" id="m-open" checked={openOnly} onChange={(e) => setOpenOnly(e.target.checked)} /> Open weights only
        </label>
      </div>

      <div className="tw">
        <table id="m-table">
          <thead>
            <tr>
              <th><span className="who">Compare</span></th>
              {COLUMNS.map((c) => (
                <th key={c.key} className={c.right ? 'r' : undefined} data-hint={c.hint}
                    aria-sort={sort.key === c.key ? (sort.dir > 0 ? 'ascending' : 'descending') : undefined}>
                  <button type="button" onClick={() => toggleSort(c.key)}>{c.label}</button>
                </th>
              ))}
              <th data-hint="Yes: sold directly by Azure. Foundry: offered in the Microsoft Foundry catalogue; check the versions available to your subscription.">On Azure</th>
            </tr>
          </thead>
          <tbody>
            {list.length === 0 && <tr><td colSpan={9}>No model matches these filters.</td></tr>}
            {list.map((m) => (
              <tr key={m.id}>
                <td>
                  <input type="checkbox" aria-label={`Compare ${m.name}`} checked={picked.includes(m.id)}
                         disabled={!g.isPriced(m)} onChange={() => togglePick(m.id)} />
                </td>
                <td>
                  <ExternalLink href={m.source}><b>{m.name}</b></ExternalLink>{' '}
                  <span className="who">
                    {g.vendor(m.vendor).name} · <span className="hint" data-hint={WEIGHTS_HINT[m.weights]}>{WEIGHTS[m.weights].toLowerCase()} weights</span>
                  </span>
                  <div className="who">{m.note}</div>
                </td>
                <td><TierChip id={m.tier} /></td>
                <td className="r num">{g.isPriced(m) ? money(m.input) + (m.priceNote === 'launch' ? ' †' : '') : ''}</td>
                <td>
                  {m.output != null ? (
                    <div className="pbar" title={`${m.name}: ${money(m.output)} per 1M output tokens`}>
                      <i style={{ width: Math.max(2, Math.round((m.output / maxOut) * 90)) }} />
                      <span className="num">{money(m.output)}</span>
                    </div>
                  ) : (m.unitPrice || 'No per-token fee')}
                </td>
                <td className="r num">{g.isPriced(m) ? small(g.cost(m)) : ''}</td>
                <td className="r num">{g.energy(m) != null ? `${g.energy(m).toFixed(1)} Wh` : ''}</td>
                <td className="r num">{g.water(m) != null ? `${g.water(m).toFixed(1)} mL` : ''}</td>
                <td>{g.onAzure(m)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="who" style={{ marginTop: 8 }}>
        † Launch list price, to confirm in the Azure pricing calculator. Energy and water are estimates by model class, uncertain by at least a factor of three; water includes the water used to generate the electricity. Tick up to three models to compare them.
      </p>

      <div className="cmp">
        {compared.map((m) => (
          <div className="panel" key={m.id}>
            <TierChip id={m.tier} />
            <h3>{m.name}</h3>
            <dl>
              <dt>Vendor</dt><dd>{g.vendor(m.vendor).name}</dd>
              <dt>Input, per 1M tokens</dt><dd className="num">{money(m.input)}</dd>
              <dt>Output, per 1M tokens</dt><dd className="num">{money(m.output)}</dd>
              <dt>Context</dt><dd>{m.context || 'Not stated'}</dd>
              <dt>Weights</dt><dd>{WEIGHTS[m.weights]}</dd>
              <dt>On Azure</dt><dd>{g.onAzure(m)}</dd>
              <dt>One request</dt><dd className="num">{small(g.cost(m))}</dd>
              <dt>1,000 requests</dt><dd className="num">{big(g.cost(m) * 1000)}</dd>
              <dt>Energy per request</dt><dd className="num">{g.energy(m).toFixed(1)} Wh</dd>
              <dt>Water per request</dt><dd className="num">{g.water(m).toFixed(1)} mL</dd>
              <dt>Relative cost</dt><dd className="num">{ratio(g.cost(m) / base)}</dd>
            </dl>
          </div>
        ))}
      </div>

      <h3 className="sub">Vendors</h3>
      <div className="vend">
        {data.vendors.map((v) => (
          <div className="panel" key={v.id}>
            <h3>{v.name}</h3>
            <dl>
              <dt>Based in</dt><dd>{v.base}</dd>
              <dt>On Azure</dt><dd>{v.azure}</dd>
              <dt>Mainland China</dt><dd>{v.china ? 'Available' : 'Not officially available'}</dd>
              <dt>Open-weight models</dt><dd>{v.openWeights}</dd>
              <dt>Footprint published</dt><dd>{v.footprint}</dd>
              <dt>Stands out for</dt><dd>{v.strength}</dd>
            </dl>
          </div>
        ))}
      </div>
    </>
  );
}
