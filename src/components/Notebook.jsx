import { useEffect, useRef, useState } from 'react';
import { visibleItems } from '../logic/score.js';
import { fill, num } from '../logic/format.js';

const PER_PAGE = 10;

export default function Notebook({ state, update, ui, quiz, lang, restart }) {
  const items = visibleItems(state.adult);
  const total = Math.ceil(items.length / PER_PAGE);
  const page = Math.min(state.page, total - 1);
  const count = items.filter(([id]) => state.checked.includes(id)).length;
  const [asking, setAsking] = useState(false);
  const pad = useRef(null);

  const go = (to) => {
    if (to < 0 || to >= total || to === page) return;
    update({ page: to });
    // On short screens, bring the top of the new page back into view.
    if (pad.current.getBoundingClientRect().top < 0) pad.current.scrollIntoView({ behavior: 'smooth' });
  };
  const toggle = (id) =>
    update((s) => ({ checked: s.checked.includes(id) ? s.checked.filter((x) => x !== id) : [...s.checked, id] }));

  useEffect(() => {
    const onKey = (e) => {
      const forward = lang === 'fa' ? 'ArrowLeft' : 'ArrowRight';
      const back = lang === 'fa' ? 'ArrowRight' : 'ArrowLeft';
      if (e.key === forward) go(page + 1);
      if (e.key === back) go(page - 1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const last = page === total - 1;
  const finish = () => update({ screen: 'result' });

  return (
    <section className="notebook">
      <p className="status" aria-live="polite">
        <span>{fill(ui.pageOf, { page: num(page + 1, lang), total: num(total, lang) })}</span>
        <span>{fill(ui.ticked, { count: num(count, lang) })}</span>
      </p>

      <div className="pad" ref={pad}>
        <div className="bunch" style={{ height: Math.min(page, 9) * 4 }} />
        <div className="rings" aria-hidden="true">
          {Array.from({ length: 11 }, (_, i) => <i key={i} />)}
        </div>
        <div className="stack" style={{ '--left': Math.min(total - 1 - page, 5) }}>
          {Array.from({ length: total }, (_, p) => {
            const where = p < page ? 'folded' : p === page ? 'current' : p === page + 1 ? 'next' : 'buried';
            return (
              <div key={p} className={`sheet ${where}`} style={{ zIndex: p < page ? total + p : total - p }} inert={p !== page}>
                <ul>
                  {items.slice(p * PER_PAGE, (p + 1) * PER_PAGE).map(([id, , flag]) => (
                    <li key={id}>
                      <label className="item">
                        <input type="checkbox" checked={state.checked.includes(id)} onChange={() => toggle(id)} />
                        <span className="box" />
                        <span className="text">
                          {quiz.items[id]}
                          {flag === 'adult' && <small>{lang === 'fa' ? '۱۸+' : '18+'}</small>}
                        </span>
                      </label>
                    </li>
                  ))}
                </ul>
                <span className="folio">{num(p + 1, lang)}</span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="turn">
        <button className="btn" onClick={() => go(page - 1)} disabled={page === 0}>{ui.prev}</button>
        {last ? (
          <button className="btn primary" onClick={finish}>{ui.finish}</button>
        ) : (
          <button className="btn primary" onClick={() => go(page + 1)}>{ui.next}</button>
        )}
      </div>

      <nav className="dots" aria-label={ui.pagesNav}>
        {Array.from({ length: total }, (_, p) => (
          <button
            key={p}
            aria-label={fill(ui.goPage, { page: num(p + 1, lang) })}
            aria-current={p === page ? 'page' : undefined}
            className={items.slice(p * PER_PAGE, (p + 1) * PER_PAGE).some(([id]) => state.checked.includes(id)) ? 'has' : ''}
            onClick={() => go(p)}
          />
        ))}
      </nav>

      <div className="foot">
        {asking ? (
          <>
            <span>{ui.restartAsk}</span>
            <button className="btn small danger" onClick={restart}>{ui.restartYes}</button>
            <button className="btn small" onClick={() => setAsking(false)}>{ui.cancel}</button>
          </>
        ) : (
          <>
            <button className="btn small" onClick={() => setAsking(true)}>{ui.restart}</button>
            {!last && count > 0 && <button className="btn small" onClick={finish}>{ui.finishEarly}</button>}
          </>
        )}
      </div>
    </section>
  );
}
