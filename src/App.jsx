import { useEffect, useMemo, useState } from 'react';
import { loadGuide } from './lib/dataSource.js';
import { createGuide, GuideContext } from './lib/guide.js';
import { Header, Intro, Footer } from './components/Layout.jsx';
import Hints from './components/Hints.jsx';
import Finder from './views/Finder.jsx';
import UseCases from './views/UseCases.jsx';
import Models from './views/Models.jsx';
import Frugality from './views/Frugality.jsx';
import Responsible from './views/Responsible.jsx';
import Sources from './views/Sources.jsx';

const VIEWS = [
  { id: 'finder', label: 'Finder', Component: Finder },
  { id: 'use-cases', label: 'Use cases', Component: UseCases },
  { id: 'models', label: 'Models', Component: Models },
  { id: 'frugality', label: 'Frugality', Component: Frugality },
  { id: 'responsible', label: 'Responsible use', Component: Responsible },
  { id: 'sources', label: 'Sources', Component: Sources },
];

function useHashRoute(ids) {
  const read = () => (ids.includes(window.location.hash.slice(1)) ? window.location.hash.slice(1) : ids[0]);
  const [route, setRoute] = useState(read);
  useEffect(() => {
    const onChange = () => setRoute(read());
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);
  return route;
}

export default function App() {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const current = useHashRoute(VIEWS.map((v) => v.id));

  useEffect(() => {
    loadGuide().then(setData).catch(setError);
  }, []);

  const guide = useMemo(() => (data ? createGuide(data) : null), [data]);

  if (error) return <p className="loading">The guide could not be loaded. Reload the page or contact the AI Innovation Centre.</p>;
  if (!guide) return <p className="loading">Loading the guide…</p>;

  return (
    <GuideContext.Provider value={guide}>
      <Header views={VIEWS} current={current} />
      <Intro />
      <main className="wrap">
        {/* Views stay mounted so filters and inputs survive a change of section. */}
        {VIEWS.map(({ id, Component }) => (
          <section className="view" key={id} hidden={id !== current}>
            <Component />
          </section>
        ))}
      </main>
      <Footer />
      <Hints />
    </GuideContext.Provider>
  );
}
