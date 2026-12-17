import { useEffect, useState } from "react";
import { pickMessage, score } from "../logic/score.js";
import { drawPoster } from "../logic/poster.js";
import { download, share } from "../logic/share.js";
import { fill, percent } from "../logic/format.js";
import cinema from "../art/badges/cinema.svg";
import main from "../art/badges/main.svg";
import lore from "../art/badges/lore.svg";
import dev from "../art/badges/dev.svg";
import npc from "../art/badges/npc.svg";

const BADGES = { cinema, main, lore, dev, npc };

const TARGETS = [
  ["telegram", "#2f8fbf"],
  ["whatsapp", "#2f8f5b"],
  ["instagram", "#a8446f"],
  ["story", "#b8612f"],
  ["tiktok", "#2b2a3c"],
  ["discord", "#5560b8"],
  ["more", "#6b4226"],
];

function useCountUp(target) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches)
      return setValue(target);
    let frame;
    const start = performance.now();
    const tick = (now) => {
      const t = Math.min(1, (now - start) / 1200);
      setValue(Math.round(target * (1 - (1 - t) ** 3)));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target]);
  return value;
}

export default function Verdict({ state, update, ui, quiz, lang, restart }) {
  const result = score(state.checked, state.adult);
  const info = quiz.verdicts[result.verdict];
  const seed = `${state.name}:${state.checked.length}`;
  const message = fill(
    pickMessage(quiz.verdicts[result.messages][state.occasion], seed),
    { name: state.name },
  );
  const showPercent = true;
  const shown = useCountUp(result.percent);
  const header = fill(ui[`posterFor.${state.occasion}`], { name: state.name });

  const [posters, setPosters] = useState(null);
  const [size, setSize] = useState("post");
  const [toast, setToast] = useState("");
  const [asking, setAsking] = useState(false);

  // Posters are drawn up front phones only allow sharing right at the moment of the tap.
  useEffect(() => {
    let alive = true;
    let made = [];
    setPosters(null);
    const data = {
      lang,
      header,
      badge: BADGES[result.verdict],
      value: result.percent,
      percent: percent(result.percent, lang),
      showPercent,
      title: info.title,
      tagline: info.tagline,
      message,
      footer: ui.posterFoot,
      app: ui.appName,
    };
    Promise.all([drawPoster("post", data), drawPoster("story", data)])
      .then(([post, story]) => {
        if (!alive) return;
        made = [URL.createObjectURL(post), URL.createObjectURL(story)];
        setPosters({ post, story, urls: { post: made[0], story: made[1] } });
      })
      .catch(() => alive && setToast(ui.toastFail));
    return () => {
      alive = false;
      made.forEach(URL.revokeObjectURL);
    };
  }, [lang, header, message, result.verdict, result.percent]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 6000);
    return () => clearTimeout(t);
  }, [toast]);

  async function send(target) {
    const text = fill(ui.shareText, {
      percent: percent(result.percent, lang),
      title: info.title,
    });
    const key = await share(target, { ...posters, text }).catch(
      () => "toastFail",
    );
    if (key) setToast(fill(ui[key], { app: ui[target] }));
  }

  return (
    <div className="result">
      <article className="paper verdict">
        <p className="for">{header}</p>
        <img className="badge" src={BADGES[result.verdict]} alt="" />
        <p className="score">
          <strong>{percent(shown, lang)}</strong> <span>{ui.goodPercent}</span>
        </p>
        <div
          className="meter"
          role="img"
          aria-label={percent(result.percent, lang)}
        >
          {Array.from({ length: 20 }, (_, i) => (
            <i key={i} className={i < Math.round(shown / 5) ? "on" : ""} />
          ))}
        </div>
        <h1>{info.title}</h1>
        <p className="tagline">{info.tagline}</p>
        <p className="message">{message}</p>
        {state.checked.length === 0 && (
          <p className="error">{ui.nothingTicked}</p>
        )}
      </article>

      <section className="paper sharing">
        <h2>{ui.shareTitle}</h2>
        <div className="sizes">
          {["post", "story"].map((s) => (
            <button
              key={s}
              className="btn small"
              aria-pressed={size === s}
              onClick={() => setSize(s)}
            >
              {ui[s === "post" ? "sizePost" : "sizeStory"]}
            </button>
          ))}
        </div>
        <div className={`preview ${size}`}>
          {posters ? (
            <img
              src={posters.urls[size]}
              alt={fill(ui.posterAlt, { name: state.name, title: info.title })}
            />
          ) : (
            <p>{ui.making}</p>
          )}
        </div>
        <button
          className="btn primary"
          disabled={!posters}
          onClick={() => download(posters[size], `365dayspast-${size}.png`)}
        >
          {ui.download}
        </button>
        <div className="targets">
          {TARGETS.map(([id, color]) => (
            <button
              key={id}
              className="btn"
              style={{ "--btn": color }}
              disabled={!posters}
              onClick={() => send(id)}
            >
              {ui[id]}
            </button>
          ))}
        </div>
      </section>

      <div className="foot">
        <button className="btn" onClick={() => update({ screen: "quiz" })}>
          {ui.edit}
        </button>
        {asking ? (
          <>
            <span>{ui.restartAsk}</span>
            <button className="btn small danger" onClick={restart}>
              {ui.restartYes}
            </button>
            <button className="btn small" onClick={() => setAsking(false)}>
              {ui.cancel}
            </button>
          </>
        ) : (
          <button className="btn" onClick={() => setAsking(true)}>
            {ui.restart}
          </button>
        )}
      </div>

      <p className="toast" role="status">
        {toast}
      </p>
    </div>
  );
}
