import { cn } from "@/lib/utils";

export interface Choice<T extends string> { value: T; title: string; hint?: string; disabled?: boolean }

/** Large tappable radio cards (mode of shooting, deliverables). */
export function ChoiceCards<T extends string>({ name, legend, choices, value, onChange, columns = 2 }: {
  name: string; legend: string; choices: Choice<T>[]; value: T | null; onChange: (v: T) => void; columns?: 2 | 3;
}) {
  return (
    <fieldset>
      <legend className="mb-3 font-semibold text-foreground">{legend}</legend>
      <div className={cn("grid gap-3", columns === 3 ? "sm:grid-cols-3" : "sm:grid-cols-2")}>
        {choices.map((c) => (
          <label key={c.value} className={cn(
            "flex cursor-pointer flex-col rounded-xl border-2 p-4 transition-colors",
            value === c.value ? "border-primary bg-primary/10" : "border-border hover:border-primary/50",
            c.disabled && "cursor-not-allowed opacity-45 hover:border-border",
          )}>
            <input type="radio" name={name} value={c.value} checked={value === c.value} disabled={c.disabled}
              onChange={() => onChange(c.value)} className="sr-only" />
            <span className="font-semibold text-foreground">{c.title}</span>
            {c.hint && <span className="mt-1 text-sm text-muted-foreground">{c.hint}</span>}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
