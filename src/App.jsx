import { useEffect, useState } from "react";
import faUi from "./content/fa/ui.json";
import faQuiz from "./content/fa/quiz.json";
import enUi from "./content/en/ui.json";
import enQuiz from "./content/en/quiz.json";
import { EMPTY, load, save } from "./logic/storage.js";
import Scene from "./components/Scene.jsx";
import StartCard from "./components/StartCard.jsx";
import Notebook from "./components/Notebook.jsx";
import Verdict from "./components/Verdict.jsx";

const CONTENT = {
  fa: { ui: faUi, quiz: faQuiz },
  en: { ui: enUi, quiz: enQuiz },
};

export default function App() {
  const [state, setState] = useState(load);
  const lang = CONTENT[state.lang] ? state.lang : "fa";
  const { ui, quiz } = CONTENT[lang];
  const update = (patch) =>
    setState((s) => ({
      ...s,
      ...(typeof patch === "function" ? patch(s) : patch),
    }));

  useEffect(() => {
    save(state);
  }, [state]);
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "fa" ? "rtl" : "ltr";
    document.title = ui.docTitle;
  }, [lang, ui]);
  useEffect(() => {
    window.scrollTo(0, 0); // braces matter: newer browsers return a promise here
  }, [state.screen]);

  const props = {
    state,
    update,
    ui,
    quiz,
    lang,
    restart: () => setState({ ...EMPTY, lang }),
  };

  return (
    <div className="app" data-theme={state.occasion}>
      <Scene occasion={state.occasion} />
      <header className="top">
        <p className="sign">{ui.appName}</p>
        <button
          className="btn small"
          onClick={() => update({ lang: lang === "fa" ? "en" : "fa" })}
          lang={lang === "fa" ? "en" : "fa"}
        >
          {ui.switchLang}
        </button>
      </header>
      <main>
        {state.screen === "quiz" ? (
          <Notebook {...props} />
        ) : state.screen === "result" ? (
          <Verdict {...props} />
        ) : (
          <StartCard {...props} />
        )}
      </main>
      <footer className="site-footer">
        <span>
          2026 © 365 Gone By.{" "}
          <a href="idarigan.vercel.app" target="_blank" rel="noreferrer">
            Dara
          </a>
        </span>
      </footer>
    </div>
  );
}
