import categories from '../categories.json';
import Credits from './Credits';
import SelectField from './SelectField';

const difficulties = [
  ['easy', 'Easy'],
  ['medium', 'Medium'],
  ['hard', 'Hard'],
];
const types = [
  ['multiple', 'Multiple choice'],
  ['boolean', 'True / False'],
];

export default function QuizSetup({ settings, loading, error, onChange, onStart }) {
  return (
    <section className="layout quiz">
      <div className="intro">
        <h1>
          Quizzical<span>.</span>
        </h1>
        <p>Five questions, one round. Pick a category or let chance decide.</p>
        <Credits />
      </div>
      <form className="quiz-form" onSubmit={onStart} aria-busy={loading}>
        <h2>Round settings</h2>
        <fieldset disabled={loading}>
          <SelectField
            name="category"
            label="Category"
            options={categories}
            value={settings.category}
            onChange={onChange}
          />
          <SelectField
            name="difficulty"
            label="Difficulty"
            options={difficulties}
            value={settings.difficulty}
            onChange={onChange}
          />
          <SelectField
            name="type"
            label="Type"
            options={types}
            value={settings.type}
            onChange={onChange}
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
