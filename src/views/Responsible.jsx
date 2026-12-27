import { useGuide } from '../lib/guide.js';
import { EvidenceCards } from '../components/Layout.jsx';

const QUESTIONS = [
  ['Does this need AI?', 'If a search, a formula or the library answers it, stop here.'],
  ['How sensitive is the data?', 'Public: any route. Internal: an assistant provided by SKEMA. Personal or confidential: a SKEMA platform on Azure or a model on your own machine.'],
  ['One task or many steps?', 'One clear task: small. Analysis and drafting: balanced. Many dependent steps: high or frontier.'],
  ['How often will it run?', 'Once: a chat app. Thousands of times: small model, batch mode, routing.'],
  ['Who checks the result?', 'Name the person who verifies facts and references and signs the outcome.'],
];

const SEARCH_IS_ENOUGH = [
  'A fact, a date, a definition, an address, an opening time',
  'A calculation, a conversion, a financial formula',
  'Finding an article or a book',
  'Current news, prices, regulations in force',
  'A SKEMA rule or deadline: read the official document',
];

const MODEL_IS_USEFUL = [
  'Understanding a difficult concept at your level',
  'Rewriting, summarising or translating a text you provide',
  'Feedback on a draft, a plan or a piece of code',
  'Synthesis of many long documents',
  'Long problems with many dependent steps',
];

const HALLUCINATION = [
  ['References, quotations, page numbers, links', 'The form of a citation is easy to imitate; the exact item is rarely memorised. Measured invention rates run from 11% to 57%.', 'Use a search-connected tool or the library and open each source.'],
  ['Recent events', 'The model knows nothing after its training cut-off and fills the gap.', 'Use web search or a news source.'],
  ['Rare or local facts', 'A small company, a SKEMA regulation or a person appear rarely in training data.', 'Give the document to the model and ask it to answer from it.'],
  ['Exact numbers and calculations', 'Predicting text is not calculating.', 'Use a spreadsheet or a model that runs code.'],
  ['Very long documents', 'Details in the middle are more easily missed.', 'Split the document; ask for the passage behind each claim.'],
  ['Questions with a false premise', 'The model tends to accept the premise and build on it.', 'Ask neutrally; ask what would contradict the answer.'],
];

export default function Responsible() {
  const { data } = useGuide();
  return (
    <>
      <span className="rule" />
      <h2>Responsible use</h2>
      <p className="lead">A bigger model fixes none of these. Five questions, in order, before you start.</p>
      <div className="panel">
        <ol className="steps">
          {QUESTIONS.map(([q, a]) => (
            <li key={q}><div><b>{q}</b><span>{a}</span></div></li>
          ))}
        </ol>
      </div>

      <h3 className="sub">Search or AI</h3>
      <div className="two">
        <div className="panel">
          <h3>A search, a spreadsheet or the library is enough for</h3>
          <ul>{SEARCH_IS_ENOUGH.map((x) => <li key={x}>{x}</li>)}</ul>
        </div>
        <div className="panel">
          <h3>A model is useful for</h3>
          <ul>{MODEL_IS_USEFUL.map((x) => <li key={x}>{x}</li>)}</ul>
        </div>
      </div>

      <h3 className="sub">When models invent things</h3>
      <div className="tw">
        <table>
          <thead><tr><th>Situation</th><th>Why the risk is high</th><th>What to do</th></tr></thead>
          <tbody>
            {HALLUCINATION.map(([s, why, todo]) => (
              <tr key={s}><td><b>{s}</b></td><td>{why}</td><td>{todo}</td></tr>
            ))}
          </tbody>
        </table>
      </div>

      <h3 className="sub">Where the data goes</h3>
      <div className="tw">
        <table>
          <thead><tr><th>Route</th><th>Conversations used for training</th><th>Fits</th><th>Watch for</th></tr></thead>
          <tbody>
            {data.routes.map((r) => (
              <tr key={r.id}>
                <td><b>{r.name}</b><div className="who">{r.explain}</div></td>
                <td>{r.training}</td><td>{r.fits}</td><td>{r.watch}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h3 className="sub">By audience</h3>
      <div className="aud">
        {data.audiences.map((a) => (
          <article key={a.id}>
            <h4>{a.name}</h4>
            <p>Default: {a.defaultTier}</p>
            <p>Main risk: {a.risk}</p>
            <div className="foot">{a.rule}</div>
          </article>
        ))}
      </div>

      <h3 className="sub">What the evidence says</h3>
      <EvidenceCards items={data.evidence.filter((e) => e.topic === 'Responsible use')} />
    </>
  );
}
