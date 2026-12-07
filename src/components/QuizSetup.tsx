import type { FormEvent } from 'react';
import type { QuizSettings } from '../types';
import categories from '../categories';
import Credits from './Credits';
import SelectField from './SelectField';

const difficulties = [
  ['easy', 'Easy'],
  ['medium', 'Medium'],
  ['hard', 'Hard'],
] as const;
const types = [
  ['multiple', 'Multiple choice'],
  ['boolean', 'True / False'],
] as const;

type QuizSetupProps = {
  settings: QuizSettings;
  loading: boolean;
  error: string;
  onChange: (settings: QuizSettings) => void;
  onStart: (event: FormEvent<HTMLFormElement>) => void;
};

export default function QuizSetup({ settings, loading, error, onChange, onStart }: QuizSetupProps) {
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
            onChange={(category) => onChange({ ...settings, category })}
          />
          <SelectField
            name="difficulty"
            label="Difficulty"
            options={difficulties}
            value={settings.difficulty}
            onChange={(difficulty) => onChange({ ...settings, difficulty })}
          />
          <SelectField
            name="type"
            label="Type"
            options={types}
            value={settings.type}
            onChange={(type) => onChange({ ...settings, type })}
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
