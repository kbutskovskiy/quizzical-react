import type { QuizSettings } from '../types';

type SelectFieldProps<T extends string> = {
  name: keyof QuizSettings;
  label: string;
  options: readonly (readonly [T, string])[];
  value: T | '';
  onChange: (value: T | '') => void;
};

export default function SelectField<T extends string>({
  name, label, options, value, onChange,
}: SelectFieldProps<T>) {
  return (
    <label className="select-field">
      {label}
      <select
        name={name}
        value={value}
        onChange={(event) => {
          const selected = options.find(([id]) => id === event.currentTarget.value);
          onChange(selected?.[0] ?? '');
        }}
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
