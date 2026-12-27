import { useGuide } from '../lib/guide.js';
import ExternalLink from '../components/ExternalLink.jsx';

export default function Sources() {
  const { data } = useGuide();
  return (
    <>
      <span className="rule" />
      <h2>Sources</h2>
      <p className="lead">Every figure in this guide links to where it was read. Pages checked each week are listed first.</p>

      <h3 className="sub" style={{ marginTop: 0 }}>Checked weekly</h3>
      <div className="tw">
        <table>
          <thead><tr><th>Page</th><th>Watched for</th></tr></thead>
          <tbody>
            {data.sources.map((s) => (
              <tr key={s.url}><td><ExternalLink href={s.url}>{s.name}</ExternalLink></td><td>{s.watch}</td></tr>
            ))}
          </tbody>
        </table>
      </div>

      <h3 className="sub">Evidence</h3>
      <div className="tw">
        <table>
          <thead><tr><th>Topic</th><th>Finding</th><th>Source</th><th>Limit</th></tr></thead>
          <tbody>
            {data.evidence.map((e) => (
<tr key={e.id}><td>{e.topic}</td><td>{e.claim}</td><td><ExternalLink href={e.url}>{e.source}</ExternalLink></td><td>{e.limit}</td></tr>
            ))}
          </tbody>
        </table>
      </div>

      <h3 className="sub">Change log</h3>
      <div className="tw">
        <table>
          <thead><tr><th>Date</th><th>Change</th><th>Source</th></tr></thead>
          <tbody>
            {data.changelog.map((c) => (
              <tr key={c.summary}><td className="num">{c.date}</td><td>{c.summary}</td><td>{c.source}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
