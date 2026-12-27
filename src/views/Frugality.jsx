import { useState } from 'react';
import { useGuide } from '../lib/guide.js';
import { money, big, int, ratio } from '../lib/format.js';
import TierChip from '../components/TierChip.jsx';
import { EvidenceCards } from '../components/Layout.jsx';

const HABITS = [
  'Pick the tier before writing the prompt.',
  'Leave reasoning or thinking mode off unless the problem has several dependent steps.',
  'Ask for the length you need. Output tokens cost 3 to 8 times input tokens.',
  'Start a new chat for a new topic. The whole history is resent with every message.',
  'Refine one good answer instead of regenerating five.',
  'Use text when text is enough. Images and video cost far more.',
  'Batch repetitive work on a small model, at half price where offered.',
  'On School platforms, route by task: small model first, larger model on failure.',
];

const FIELDS = [
  { key: 'users', label: 'People' },
  { key: 'perDay', label: 'Requests per person per day' },
  { key: 'days', label: 'Days per year' },
  { key: 'tokensIn', label: 'Input tokens per request', hint: 'One page of text is about 650 tokens. Everything you paste counts, and so does the earlier conversation.' },
  { key: 'tokensOut', label: 'Output tokens per request', hint: '500 tokens is about three quarters of a page. Output drives both cost and energy.' },
];

export default function Frugality() {
  const g = useGuide();
  const { data } = g;
  const [load, setLoad] = useState({ users: 1000, perDay: 10, days: 200, tokensIn: 1000, tokensOut: 500 });
  const [modelA, setModelA] = useState('gpt-6-3-astra');
  const [modelB, setModelB] = useState('gpt-6-luna');
  const [reasoning, setReasoning] = useState(false);

  const n = (key) => Math.max(0, Number(load[key]) || 0);
  const runs = n('users') * n('perDay') * n('days');
  const factor = reasoning ? g.reasoningFactor : 1;

  const yearly = (id) => {
    const m = data.models.find((x) => x.id === id);
    const wh = g.energy(m, n('tokensOut')) * factor;
    const ml = g.water(m, n('tokensOut')) * factor;
    return { m, cost: runs * g.cost(m, n('tokensIn'), n('tokensOut')), wh, ml, kwh: (runs * wh) / 1000, litres: (runs * ml) / 1000 };
  };
  const a = yearly(modelA), b = yearly(modelB);
  const hi = Math.max(a.cost, b.cost), lo = Math.min(a.cost, b.cost);

  const options = g.byPriority(g.priced).map((m) => (
    <option key={m.id} value={m.id}>{m.name} ({money(m.input)} / {money(m.output)})</option>
  ));

  const topWh = g.tier('frontier').energyWh * g.reasoningFactor;
  const azure = data.hosting.azure.waterTotal;
  const ladder = [
    ...['local', 'small', 'balanced', 'high', 'frontier'].map((id) => ({ id, wh: g.tier(id).energyWh })),
    { id: 'frontier', label: 'Frontier, high reasoning', wh: topWh },
  ];

  const Card = ({ x }) => (
    <div>
      <h4>{x.m.name}</h4>
      <b className="num">{big(x.cost)}</b><span>per year</span>
      <b className="num">{int(x.kwh)} kWh</b><span>electricity, {x.wh.toFixed(1)} Wh per request</span>
      <b className="num">{int(x.litres)} L</b><span>water, {x.ml.toFixed(1)} mL per request</span>
    </div>
  );

  return (
    <>
      <span className="rule" />
      <h2>Frugality</h2>
      <p className="lead">The same workload on two models: money, energy and water over a year. Change the numbers to match a course, a service or a platform.</p>

      <form className="panel" onSubmit={(e) => e.preventDefault()}>
        <div className="calc">
          {FIELDS.map((f) => (
            <label className="f" key={f.key} data-hint={f.hint}>
              {f.label}
              <input type="number" id={`c-${f.key}`} min="1" value={load[f.key]}
                     onChange={(e) => setLoad((l) => ({ ...l, [f.key]: e.target.value }))} />
            </label>
          ))}
        </div>
        <div className="calc">
          <label className="f">Model A<select id="c-a" value={modelA} onChange={(e) => setModelA(e.target.value)}>{options}</select></label>
          <label className="f">Model B<select id="c-b" value={modelB} onChange={(e) => setModelB(e.target.value)}>{options}</select></label>
        </div>
        <label className="f" data-hint="In reasoning mode the model writes hidden intermediate steps before answering. Measured energy rises 3.7 to 30 times; 7.4 is the factor reported for GPT-5 between minimal and high effort.">
          <input type="checkbox" id="c-reason" checked={reasoning} onChange={(e) => setReasoning(e.target.checked)} />{' '}
          Reasoning mode at high effort on every request (energy and water × {g.reasoningFactor})
        </label>

        <div className="out" aria-live="polite">
          <div>
            <h4>Workload</h4>
            <b className="num">{int(runs)}</b><span>requests per year</span>
            <b className="num">{int(n('tokensIn') * 0.75)} / {int(n('tokensOut') * 0.75)}</b><span>words in and out per request, approximately</span>
          </div>
          <Card x={a} />
          <Card x={b} />
          <div>
            <h4>Difference</h4>
            <b className="num">{lo > 0 ? ratio(hi / lo) : ''}</b><span>in cost, {big(hi - lo)} a year</span>
            <b className="num">{int(Math.abs(a.kwh - b.kwh))} kWh</b><span>electricity a year</span>
            <b className="num">{int(Math.abs(a.litres - b.litres))} L</b><span>water a year</span>
          </div>
        </div>
        <p className="note">
          Energy per request is estimated by model class from published measurements of 2025 models, then scaled by output length. Water is energy multiplied by the water factor of the hosting region, including electricity generation. Use these figures to compare options, not for carbon accounting.
        </p>
      </form>

      <h3 className="sub">Energy and water per request, by tier</h3>
      <div className="tw">
        <table>
          <thead>
            <tr><th>Tier</th><th>Energy for one standard request</th><th className="r">Water on Azure</th><th className="r">Per million requests</th></tr>
          </thead>
          <tbody>
            {ladder.map((row) => (
              <tr key={row.label ?? row.id}>
                <td><TierChip id={row.id} label={row.label} /></td>
                <td>
                  <div className="pbar">
                    <i style={{ width: Math.max(2, (row.wh / topWh) * 300), maxWidth: '65%' }} />
                    <span className="num">{row.wh.toFixed(1)} Wh</span>
                  </div>
                </td>
                <td className="r num">{(row.wh * azure).toFixed(1)} mL</td>
                <td className="r num">{int(row.wh * 1000)} kWh · {int(row.wh * azure * 1000)} L</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h3 className="sub">Eight habits</h3>
      <div className="panel">
        <ol className="rules">{HABITS.map((h) => <li key={h}>{h}</li>)}</ol>
      </div>

      <h3 className="sub">What the evidence says</h3>
      <EvidenceCards items={data.evidence.filter((e) => e.topic !== 'Responsible use')} />
    </>
  );
}
