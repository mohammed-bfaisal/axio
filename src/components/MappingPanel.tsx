import type { Mapping } from '../types';

type Props = {
  columns: string[];
  mapping: Mapping;
  onChange: (next: Mapping) => void;
};

export default function MappingPanel({ columns, mapping, onChange }: Props) {
  const set = (key: keyof Mapping, value: string) => onChange({ ...mapping, [key]: value });
  return (
    <div className="panel">
      <div className="panel-title">Column Mapping</div>
      <div className="grid-two">
        <Field label="Time / Date" value={mapping.time} options={columns} onChange={(v) => set('time', v)} />
        <Field label="Label / Category" value={mapping.label} options={columns} onChange={(v) => set('label', v)} />
        <Field label="Value" value={mapping.value} options={columns} onChange={(v) => set('value', v)} />
        <Field label="Color (optional)" value={mapping.color || ''} options={['', ...columns]} onChange={(v) => set('color', v)} />
      </div>
    </div>
  );
}

function Field({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: string[];
  onChange: (value: string) => void;
}) {
  return (
    <label className="field">
      <span>{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map((option) => (
          <option key={option} value={option}>
            {option || 'None'}
          </option>
        ))}
      </select>
    </label>
  );
}
