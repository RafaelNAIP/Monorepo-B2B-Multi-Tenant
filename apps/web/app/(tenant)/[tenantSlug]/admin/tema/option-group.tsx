interface OptionGroupProps<T extends string> {
  legend: string;
  hint?: string;
  name: string;
  options: Record<T, string>;
  value: T;
  onChange: (value: T) => void;
}

/** Escolha única entre poucas opções, todas visíveis. */
export function OptionGroup<T extends string>({
  legend,
  hint,
  name,
  options,
  value,
  onChange,
}: OptionGroupProps<T>) {
  return (
    <fieldset>
      <legend className="text-sm font-medium text-[var(--color-foreground)]">
        {legend}
        {hint && (
          <span className="ml-2 text-xs font-normal text-[var(--color-muted-foreground)]">
            {hint}
          </span>
        )}
      </legend>
      <div className="mt-2 grid grid-cols-2 gap-2">
        {(Object.entries(options) as [T, string][]).map(([option, label]) => (
          <label
            key={option}
            className="flex cursor-pointer items-center gap-2 rounded-md border border-[var(--color-border)] bg-[var(--color-background)] px-3 py-2 text-sm transition-colors has-[:checked]:border-[var(--color-primary-text)] has-[:checked]:bg-[var(--color-primary-muted)]"
          >
            <input
              type="radio"
              name={name}
              value={option}
              checked={option === value}
              onChange={() => onChange(option)}
              className="accent-[var(--color-primary-text)]"
            />
            {label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
