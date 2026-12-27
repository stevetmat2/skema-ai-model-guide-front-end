import { useMemo, useState } from 'react';
import { useGuide } from '../lib/guide.js';
import { money, small } from '../lib/format.js';
import TierChip from '../components/TierChip.jsx';
import ExternalLink from '../components/ExternalLink.jsx';

const CLOUD_TIERS = ['small', 'balanced', 'high', 'frontier'];

function ModelList({ models }) {
  const g = useGuide();
  return (
    <ul className="mlist">
      {models.map((m) => (
        <li key={m.id}>
          <span>
            <ExternalLink href={m.source}>{m.name}</ExternalLink> <small>{g.vendor(m.vendor).name}</small>
          </span>
          <small className="num fig3">
            {g.isPriced(m) ? (
              <>
                <span data-hint={`${money(m.input)} per million tokens in, ${money(m.output)} per million out. One request = 1,000 tokens in and 500 out.`}>
                  {small(g.cost(m))} per request{m.priceNote === 'launch' ? ' †' : ''}
                </span>
                <span data-hint={`Estimated electricity for one request on a ${g.tier(m.tier).name.toLowerCase()} model.`}>
                  {g.energy(m).toFixed(1)} Wh
                </span>
                <span data-hint={`Estimated water, including electricity generation, for ${g.hosting(m).name} hosting.`}>
                  {g.water(m).toFixed(1)} mL water
                </span>
              </>
            ) : (
              <>
                <span>{m.unitPrice || 'No per-token fee'}</span>
                {g.energy(m) != null && <span>{g.energy(m).toFixed(1)} Wh</span>}
              </>
            )}
          </small>
        </li>
      ))}
    </ul>
  );
}

export default function Finder() {
  const g = useGuide();
  const { data } = g;
  const [role, setRole] = useState('student');
  const [campus, setCampus] = useState('default');
  const [taskId, setTaskId] = useState('tutor');
  const [dataKind, setDataKind] = useState('public');
  const [volume, setVolume] = useState('once');

  const tasks = useMemo(() => data.useCases.filter((u) => u.audiences.includes(role)), [data, role]);
  const task = tasks.find((u) => u.id === taskId) ?? tasks[0];

  const changeRole = (next) => {
    setRole(next);
    const list = data.useCases.filter((u) => u.audiences.includes(next));
    if (!list.some((u) => u.id === taskId)) setTaskId(next === 'student' ? 'tutor' : list[0].id);
  };

  // Tasks about people are always treated as personal data, whatever the user selected.
  const forced = task.minSensitivity === 'personal' && dataKind !== 'personal';
  const sensitivity = forced ? 'personal' : dataKind;
  const t = g.tier(task.tier);
  const china = campus === 'china';

  let inTier = g.byPriority(data.models.filter((m) => m.tier === task.tier), campus);
  if (china && CLOUD_TIERS.includes(task.tier) && !inTier.some((m) => g.vendor(m.vendor).china)) {
    inTier = [...data.models.filter((m) => g.vendor(m.vendor).china && m.tier === 'high'), ...inTier];
  }
  const pricedInTier = inTier.filter((m) => g.isPriced(m) && m.tier === task.tier);
  const cheapest = pricedInTier.length ? Math.min(...pricedInTier.map((m) => g.cost(m))) : null;
  const dearest = Math.max(...g.priced.map((m) => g.cost(m)));
  const routes = data.routes.filter((r) => r.allowed.includes(sensitivity));

  const checks = task.flags.map((f) => data.flags[f]);
  if (volume === 'daily') checks.push('Many requests a day add up: keep reasoning mode off and answers short.');
  if (volume === 'scale') checks.push('At this volume use the API in batch mode and route: small model first, larger model only on failure.');
  checks.push(g.audiences[role].rule);

  return (
    <>
      <span className="rule" />
      <h2>Model finder</h2>
      <p className="lead">Five answers give a starting tier, example models with their cost and footprint, and the checks that apply.</p>
      <div className="grid2">
        <form className="panel" onSubmit={(e) => e.preventDefault()}>
          <label className="f">
            I am a
            <select id="f-role" value={role} onChange={(e) => changeRole(e.target.value)}>
              {data.audiences.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
            </select>
          </label>
          <label className="f" data-hint="ChatGPT, Claude and Gemini apps are not officially available in mainland China, so Chinese models are listed first there.">
            I study or work at
            <select id="f-campus" value={campus} onChange={(e) => setCampus(e.target.value)}>
              <option value="default">A campus outside mainland China</option>
              <option value="china">A campus in mainland China</option>
            </select>
          </label>
          <label className="f">
            I want help with
            <select id="f-task" value={task.id} onChange={(e) => setTaskId(e.target.value)}>
              {tasks.map((u) => <option key={u.id} value={u.id}>{u.title}</option>)}
            </select>
          </label>
          <label className="f" data-hint="Public: anything already published or your own notes. Internal: SKEMA documents with no personal details. Personal: anything about an identifiable person, contracts, unpublished research.">
            The data involved is
            <select id="f-data" value={dataKind} onChange={(e) => setDataKind(e.target.value)}>
              <option value="public">Public or my own notes</option>
              <option value="internal">Internal to SKEMA, not personal</option>
              <option value="personal">Personal, confidential or unpublished</option>
            </select>
          </label>
          <label className="f" data-hint="Cost and footprint depend on repetition. One request is negligible; thousands a day are not.">
            How often
            <select id="f-volume" value={volume} onChange={(e) => setVolume(e.target.value)}>
              <option value="once">Now and then</option>
              <option value="daily">Many times a day</option>
              <option value="scale">Automated, thousands of runs</option>
            </select>
          </label>
        </form>

        <div className="panel result" aria-live="polite">
          <TierChip id={task.tier} />
          <h3>{task.tier === 'none' ? 'No AI needed' : `Start with a ${t.name.toLowerCase()} model`}</h3>
          <p>{task.why}</p>

          {task.tier === 'none' ? (
            <p>Use a {t.short.toLowerCase()}.</p>
          ) : (
            <>
              <h4>Example models, {china ? 'Chinese models first' : 'Azure OpenAI first'}</h4>
              <ModelList models={inTier.slice(0, 6)} />
              {task.tier === 'specialised' && (
                <>
                  <h4>Then a small model for the text</h4>
                  <ModelList models={g.byPriority(data.models.filter((m) => m.tier === 'small'), campus).slice(0, 3)} />
                </>
              )}
              {sensitivity === 'personal' && task.tier !== 'local' && (
                <>
                  <h4>Or keep it on your own machine</h4>
                  <ModelList models={g.byPriority(data.models.filter((m) => m.tier === 'local'), campus).slice(0, 3)} />
                </>
              )}
              <p className="who">
                Per request means 1,000 tokens in and 500 tokens out, about a page and a half read and three quarters of a page written. Energy and water are estimates.
              </p>
            </>
          )}

          <h4>When to move to a bigger model</h4>
          <p>{task.stepUp}</p>

          {cheapest != null && task.tier !== 'frontier' && (
            <>
              <h4>Why not the biggest model</h4>
              <p>
                The most expensive frontier model costs about <b className="num">{Math.round(dearest / cheapest)}×</b> more per answer than the cheapest model in this tier, and uses about{' '}
                <b className="num">{(g.tier('frontier').energyWh / t.energyWh).toFixed(0)}×</b> more energy.
              </p>
            </>
          )}

          <h4>Where you may run this{sensitivity === 'public' ? '' : ' with this kind of data'}</h4>
          <ul className="where">
            {routes.map((r) => (
              <li key={r.id}>
                <b>{r.name}</b>
                <span>{r.explain}</span>
              </li>
            ))}
          </ul>
          {china && (
            <p className="note">
              ChatGPT, Claude and Gemini apps are not officially available in mainland China. OpenAI and other Western models are reached through SKEMA platforms on Azure; ask IT what is open from your campus.
            </p>
          )}

          <h4>Before you rely on it</h4>
          <ul className="checks">
            {checks.map((c) => <li key={c}>{c}</li>)}
          </ul>
          {forced ? (
            <p className="note">This task always involves records about people, so it is treated as personal data.</p>
          ) : (
            sensitivity === 'personal' && <p className="note">Personal or confidential data never goes into a personal account or a public API.</p>
          )}
        </div>
      </div>
    </>
  );
}
