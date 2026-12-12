import { useId } from "react";
import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes } from "react";

export const fieldClassName =
  "w-full min-h-12 rounded-xl border border-border bg-surface px-4 text-base text-fg placeholder:text-muted/70 transition-colors hover:border-muted/50 focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/15 aria-[invalid=true]:border-danger";

type FieldShellProps = {
  id: string;
  label?: string;
  hint?: ReactNode;
  error?: string | null;
  children: ReactNode;
};

function FieldShell({ id, label, hint, error, children }: FieldShellProps) {
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={id} className="text-sm font-medium text-fg">
          {label}
        </label>
      )}
      {children}
      {error ? (
        <p id={`${id}-desc`} className="text-sm text-danger">
          {error}
        </p>
      ) : (
        hint && (
          <p id={`${id}-desc`} className="text-xs text-muted">
            {hint}
          </p>
        )
      )}
    </div>
  );
}

type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  label?: string;
  hint?: ReactNode;
  error?: string | null;
  prefix?: string;
  trailing?: ReactNode;
};

export function Input({ label, hint, error, prefix, trailing, className = "", id, ...props }: InputProps) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const described = error || hint ? `${inputId}-desc` : undefined;

  const input = (
    <input
      {...props}
      id={inputId}
      aria-invalid={error ? true : undefined}
      aria-describedby={described}
      className={`${fieldClassName} ${prefix ? "rounded-l-none border-l-0 pl-2" : ""} ${trailing ? "pr-12" : ""} ${className}`}
    />
  );

  return (
    <FieldShell id={inputId} label={label} hint={hint} error={error}>
      <div className="relative flex">
        {prefix && (
          <span className="flex max-w-[55%] items-center truncate rounded-l-xl border border-r-0 border-border bg-surface-2 pl-3 pr-1 text-sm text-muted">
            {prefix}
          </span>
        )}
        {input}
        {trailing && <div className="absolute inset-y-0 right-1 flex items-center">{trailing}</div>}
      </div>
    </FieldShell>
  );
}

type SelectProps = SelectHTMLAttributes<HTMLSelectElement> & {
  label?: string;
  hint?: ReactNode;
  error?: string | null;
};

export function Select({ label, hint, error, className = "", id, children, ...props }: SelectProps) {
  const autoId = useId();
  const selectId = id ?? autoId;
  return (
    <FieldShell id={selectId} label={label} hint={hint} error={error}>
      <select
        {...props}
        id={selectId}
        aria-invalid={error ? true : undefined}
        aria-describedby={error || hint ? `${selectId}-desc` : undefined}
        className={`${fieldClassName} appearance-none bg-[length:1.1rem] bg-[right_0.9rem_center] bg-no-repeat pr-10 ${className}`}
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23888' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")",
        }}
      >
        {children}
      </select>
    </FieldShell>
  );
}
