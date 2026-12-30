import React from "react";

type AuthFieldElement = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

interface AuthFieldProps {
  id: string;
  label: string;
  name: string;
  value: string;
  onChange: (event: React.ChangeEvent<AuthFieldElement>) => void;
  type?: string;
  placeholder?: string;
  autoComplete?: string;
  options?: { value: string; label: string }[];
  hideLabel?: boolean;
  multiline?: boolean;
  rows?: number;
  error?: string;
  onBlur?: (event: React.FocusEvent<AuthFieldElement>) => void;
}

const AuthField: React.FC<AuthFieldProps> = ({
  id,
  label,
  name,
  value,
  onChange,
  type = "text",
  placeholder,
  autoComplete,
  options,
  hideLabel = false,
  multiline = false,
  rows = 3,
  error,
  onBlur,
}) => (
  <div className="auth-form__field">
    <label
      htmlFor={id}
      className={`auth-form__label${hideLabel ? " auth-form__label--hidden" : ""}`}
    >
      {label}
    </label>
    {options ? (
      <select
        id={id}
        name={name}
        value={value}
        onChange={onChange}
        onBlur={onBlur}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        className={`auth-form__input${error ? " auth-form__input--error" : ""}`}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    ) : multiline ? (
      <textarea
        id={id}
        name={name}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        onBlur={onBlur}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        className={`auth-form__input auth-form__textarea${
          error ? " auth-form__input--error" : ""
        }`}
        rows={rows}
      />
    ) : (
      <input
        id={id}
        name={name}
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        onBlur={onBlur}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        className={`auth-form__input${error ? " auth-form__input--error" : ""}`}
        autoComplete={autoComplete}
      />
    )}
    {error && <span id={`${id}-error`} className="auth-form__field-error">{error}</span>}
  </div>
);

export default AuthField;
