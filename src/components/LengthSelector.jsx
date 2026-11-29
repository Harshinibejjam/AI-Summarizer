import { LENGTHS } from '../utils/constants.js';

/** Radio-style selector for Short / Medium / Detailed. */
export default function LengthSelector({ value, onChange, disabled }) {
  return (
    <fieldset disabled={disabled}>
      <legend className="mb-2 text-sm font-semibold text-slate-700">Summary length</legend>
      <div className="grid grid-cols-3 gap-2">
        {LENGTHS.map((opt) => {
          const selected = value === opt.id;
          return (
            <label
              key={opt.id}
              className={`cursor-pointer rounded-xl border px-3 py-2.5 text-center transition-all ${
                selected
                  ? 'border-indigo-500 bg-indigo-50 ring-2 ring-indigo-200'
                  : 'border-slate-200 bg-white hover:border-indigo-300'
              }`}
            >
              <input
                type="radio"
                name="length"
                value={opt.id}
                checked={selected}
                onChange={() => onChange(opt.id)}
                className="sr-only"
              />
              <span className={`block text-sm font-bold ${selected ? 'text-indigo-700' : 'text-slate-800'}`}>
                {opt.label}
              </span>
              <span className="block text-xs text-slate-500">{opt.hint}</span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
