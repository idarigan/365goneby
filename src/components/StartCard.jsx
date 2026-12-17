import { useState } from 'react';
import cake from '../art/props/cake.svg';
import fir from '../art/props/fir.svg';

export default function StartCard({ state, update, ui }) {
  const [error, setError] = useState(false);

  function submit(e) {
    e.preventDefault();
    if (!state.name.trim()) return setError(true);
    update({ screen: 'quiz', name: state.name.trim() });
  }

  return (
    <form className="paper start" onSubmit={submit} noValidate>
      <h1>{ui.welcomeTitle}</h1>
      <p>{ui.welcomeBody}</p>

      <label className="field">
        <span>{ui.nameLabel}</span>
        <input
          type="text"
          value={state.name}
          maxLength={24}
          dir="auto"
          autoComplete="given-name"
          placeholder={ui.namePlaceholder}
          aria-invalid={error}
          onChange={(e) => {
            setError(false);
            update({ name: e.target.value });
          }}
        />
      </label>
      {error && <p className="error" role="alert">{ui.nameMissing}</p>}

      <fieldset>
        <legend>{ui.occasionLabel}</legend>
        <div className="choices">
          {[['newyear', fir], ['birthday', cake]].map(([id, icon]) => (
            <label key={id} className="choice">
              <input type="radio" name="occasion" checked={state.occasion === id} onChange={() => update({ occasion: id })} />
              <img src={icon} alt="" />
              <span>{ui[id]}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <label className="item">
        <input type="checkbox" checked={state.adult} onChange={(e) => update({ adult: e.target.checked, page: 0 })} />
        <span className="box" />
        <span className="text">{ui.adult}</span>
      </label>

      <button className="btn primary" type="submit">{ui.start}</button>
    </form>
  );
}
