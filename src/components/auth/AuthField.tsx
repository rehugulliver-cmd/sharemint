import { cn } from "@/lib/utils";
import { focusRing } from "@/lib/design-tokens";

type AuthFieldProps = React.InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  error?: string;
};

export function AuthField({ label, error, className, id, ...props }: AuthFieldProps) {
  const fieldId = id ?? props.name;

  return (
    <div>
      <label htmlFor={fieldId} className="sm-label">
        {label}
      </label>
      <input
        id={fieldId}
        className={cn(
          "sm-input",
          focusRing,
          error &&
            "border-red-300 focus:border-red-400 focus:ring-red-400/20",
          className,
        )}
        {...props}
      />
      {error && <p className="mt-1.5 text-xs text-danger">{error}</p>}
    </div>
  );
}

type AuthTextAreaProps = React.TextareaHTMLAttributes<HTMLTextAreaElement> & {
  label: string;
  error?: string;
};

export function AuthTextArea({
  label,
  error,
  className,
  id,
  ...props
}: AuthTextAreaProps) {
  const fieldId = id ?? props.name;

  return (
    <div>
      <label htmlFor={fieldId} className="sm-label">
        {label}
      </label>
      <textarea
        id={fieldId}
        className={cn(
          "sm-input h-auto min-h-[160px] py-3",
          focusRing,
          error &&
            "border-red-300 focus:border-red-400 focus:ring-red-400/20",
          className,
        )}
        {...props}
      />
      {error && <p className="mt-1.5 text-xs text-danger">{error}</p>}
    </div>
  );
}

type AuthSelectProps = React.SelectHTMLAttributes<HTMLSelectElement> & {
  label: string;
  options: { value: string; label: string }[];
  error?: string;
};

export function AuthSelect({
  label,
  options,
  className,
  id,
  error,
  ...props
}: AuthSelectProps) {
  const fieldId = id ?? props.name;

  return (
    <div>
      <label htmlFor={fieldId} className="sm-label">
        {label}
      </label>
      <select
        id={fieldId}
        className={cn(
          "sm-input",
          focusRing,
          error && "border-red-300 focus:border-red-400 focus:ring-red-400/20",
          className,
        )}
        {...props}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {error && <p className="mt-1.5 text-xs text-danger">{error}</p>}
    </div>
  );
}
