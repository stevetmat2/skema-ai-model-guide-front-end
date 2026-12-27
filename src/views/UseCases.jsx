import { useState } from 'react';
import { useGuide } from '../lib/guide.js';
import TierChip from '../components/TierChip.jsx';

export default function UseCases() {
  const g = useGuide();
  const { data } = g;
  const [audience, setAudience] = useState('');
  const [query, setQuery] = useState('');

  const q = query.trim().toLowerCase();
  const list = data.useCases.filter(
    (u) =>
      (!audience || u.audiences.includes(audience)) &&
      (!q || `${u.title} ${u.why} ${g.tier(u.tier).name}`.toLowerCase().includes(q))
  );

  return (
    <>
      <span className="rule" />
      <h2>Use cases</h2>
      <p className="lead">Start at the tier shown. Move up one tier only when the result is unsatisfactory twice with a clear prompt.</p>
      <div className="bar">
        <div className="seg" role="group" aria-label="Audience">
          {[{ id: '', name: 'Everyone' }, ...data.audiences].map((a) => (
            <button type="button" key={a.id} aria-pressed={a.id === audience} onClick={() => setAudience(a.id)}>
              {a.name}
            </button>
          ))}
        </div>
        <label className="f">
          Search
          <input type="search" id="uc-search" placeholder="grading, summary, OCR" value={query} onChange={(e) => setQuery(e.target.value)} />
        </label>
      </div>
      <p className="count">{list.length} of {data.useCases.length} tasks</p>
      <div className="tw">
        <table>
          <thead>
            <tr><th>Task</th><th>Start with</th><th>Why</th><th>When to move to a bigger model</th></tr>
          </thead>
          <tbody>
            {list.length === 0 && (
              <tr><td colSpan={4}>No task matches. Clear the search to see all of them.</td></tr>
            )}
            {list.map((u) => (
              <tr key={u.id}>
                <td>
                  <b>{u.title}</b>
                  <div className="who">{u.audiences.map((a) => g.audiences[a].name).join(', ')}</div>
                </td>
                <td><TierChip id={u.tier} /></td>
                <td>{u.why}</td>
                <td>{u.stepUp}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
