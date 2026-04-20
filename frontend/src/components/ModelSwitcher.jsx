const MODELS = [
  { value: 'clarix01', label: 'Clarix 0.1' },
  { value: 'mo', label: 'Clarix.mo' },
  { value: 'vio', label: 'Clarix Vio' }
];

export default function ModelSwitcher({ value, onChange }) {
  return (
    <select
      className="rounded-lg border border-clarix-border bg-black px-3 py-2 text-sm"
      value={value}
      onChange={(e) => onChange(e.target.value)}
    >
      {MODELS.map((model) => (
        <option key={model.value} value={model.value}>{model.label}</option>
      ))}
    </select>
  );
}
