import { useEffect, useRef, useState } from 'react';
import { fetchQuestions } from './trivia';
import categories from './categories.json';

const difficulties = [
  ['easy', 'Easy'],
  ['medium', 'Medium'],
  ['hard', 'Hard'],
];
const types = [
  ['multiple', 'Multiple choice'],
  ['boolean', 'True / False'],
];

function SelectField({ name, label, options, value, onChange }) {
  return (
    <label className="select-field">
      {label}
      <select
        name={name}
        value={value}
        onChange={(event) => onChange(name, event.target.value)}
      >
        <option value="">Any {label.toLowerCase()}</option>
        {options.map(([id, text]) => (
          <option key={id} value={id}>
            {text}
          </option>
        ))}
      </select>
    </label>
  );
}
function Question({ item, selected, checked, onChoose }) {
  return (
    <fieldset className="question">
      <legend>{item.question}</legend>
      <div className="choices">
        {item.options.map((text) => {
          const picked = selected === text;
          let feedback = '';
          if (checked && text === item.correct) feedback = 'Correct';
          else if (checked && picked) feedback = 'Incorrect';
          return (
            <button
              key={text}
              type="button"
              aria-pressed={picked}
              disabled={checked}
              className={'choice ' + feedback.toLowerCase()}
              onClick={() => onChoose(text)}
            >
              {text}
              {feedback && <small>{feedback}</small>}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
export default function Quizzical() {
  const [settings, setSettings] = useState({ category: '', difficulty: '', type: '' });
  const [phase, setPhase] = useState('setup');
  const [items, setItems] = useState([]);
  const [answers, setAnswers] = useState({});
  const [error, setError] = useState('');
  const pending = useRef(null);
  useEffect(() => () => pending.current?.abort(), []);

  function changeSetting(name, value) {
    setSettings((previous) => ({ ...previous, [name]: value }));
    setError('');
  }
  async function start(event) {
    event.preventDefault();
    if (pending.current) return;
    const controller = new AbortController();
    pending.current = controller;
    setError('');
    setPhase('loading');
    const timeout = setTimeout(() => controller.abort(), 15000);
    try {
      const round = await fetchQuestions(settings, controller.signal);
      setItems(round);
      setAnswers({});
      setPhase('playing');
    } catch (problem) {
      const message =
        problem.name === 'AbortError'
          ? 'The request timed out. Please try again.'
          : problem instanceof TypeError
            ? 'Could not reach Open Trivia DB. Check your connection.'
            : problem.message;
      setError(message);
      setPhase('setup');
    } finally {
      clearTimeout(timeout);
      pending.current = null;
    }
  }
  const credit = (
    <p className="credit">
      Questions from <a href="https://opentdb.com/">Open Trivia DB</a> ·{' '}
      <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>
    </p>
  );

  if (phase === 'setup' || phase === 'loading') {
    const loading = phase === 'loading';
    return (
      <section className="layout quiz">
        <div className="intro">
          <h1>
            Quizzical<span>.</span>
          </h1>
          <p>Five questions, one round. Pick a category or let chance decide.</p>
          {credit}
        </div>
        <form className="quiz-form" onSubmit={start} aria-busy={loading}>
          <h2>Round settings</h2>
          <fieldset disabled={loading}>
            <SelectField
              name="category"
              label="Category"
              options={categories}
              value={settings.category}
              onChange={changeSetting}
            />
            <SelectField
              name="difficulty"
              label="Difficulty"
              options={difficulties}
              value={settings.difficulty}
              onChange={changeSetting}
            />
            <SelectField
              name="type"
              label="Type"
              options={types}
              value={settings.type}
              onChange={changeSetting}
            />
          </fieldset>
          {error && <p role="alert">{error}</p>}
          <button className="primary" disabled={loading}>
            {loading ? 'Loading questions…' : error ? 'Try again' : 'Start quiz'}
          </button>
        </form>
      </section>
    );
  }
  const checked = phase === 'checked';
  const answered = Object.keys(answers).length;
  const score = items.filter((item) => answers[item.question] === item.correct).length;
  return (
    <section className="round quiz">
      <div className="round-head">
        <h1>
          Quizzical<span>.</span>
        </h1>
        <span aria-live="polite">
          {checked ? score + ' / 5 correct' : answered + ' / 5 answered'}
        </span>
      </div>
      {items.map((item) => (
        <Question
          key={item.question}
          item={item}
          selected={answers[item.question]}
          checked={checked}
          onChoose={(text) =>
            setAnswers((previous) => ({ ...previous, [item.question]: text }))
          }
        />
      ))}
      {checked ? (
        <button className="primary" onClick={() => setPhase('setup')}>
          Play again
        </button>
      ) : (
        <button
          className="primary"
          disabled={answered < items.length}
          onClick={() => setPhase('checked')}
        >
          Check answers
        </button>
      )}
      {credit}
    </section>
  );
}
