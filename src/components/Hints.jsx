import { useEffect, useLayoutEffect, useRef, useState } from 'react';

// One tooltip for the whole page. Any element with a data-hint attribute shows it
// on hover or keyboard focus; data-hint-title adds a bold first line.
export default function Hints() {
  const [hint, setHint] = useState(null);
  const box = useRef(null);

  useEffect(() => {
    const show = (e) => {
      const el = e.target.closest?.('[data-hint]');
      setHint(el ? { title: el.dataset.hintTitle, text: el.dataset.hint, rect: el.getBoundingClientRect() } : null);
    };
    const hide = () => setHint(null);
    document.addEventListener('mouseover', show);
    document.addEventListener('focusin', show);
    document.addEventListener('focusout', hide);
    window.addEventListener('scroll', hide, { passive: true });
    return () => {
      document.removeEventListener('mouseover', show);
      document.removeEventListener('focusin', show);
      document.removeEventListener('focusout', hide);
      window.removeEventListener('scroll', hide);
    };
  }, []);

  useLayoutEffect(() => {
    const el = box.current;
    if (!hint || !el) return;
    const { rect } = hint;
    const x = Math.min(Math.max(8, rect.left + rect.width / 2 - el.offsetWidth / 2), window.innerWidth - el.offsetWidth - 8);
    const above = rect.top - el.offsetHeight - 8;
    el.style.left = `${x}px`;
    el.style.top = `${above < 8 ? rect.bottom + 8 : above}px`;
  }, [hint]);

  return (
    <div id="tip" role="tooltip" ref={box} className={hint ? 'on' : ''}>
      {hint?.title && <b>{hint.title}</b>}
      {hint?.text}
    </div>
  );
}
