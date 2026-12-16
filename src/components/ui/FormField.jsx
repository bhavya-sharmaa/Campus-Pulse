import React, { useId } from 'react';

/**
 * Reusable text/number/email/password input field with label and validation error message
 */
export function InputField({
  label,
  error,
  helperText,
  id,
  type = 'text',
  className = '',
  required = false,
  ...props
}) {
  const generatedId = useId();
  const inputId = id || (label ? `${label.toLowerCase().replace(/\s+/g, '-')}-${generatedId}` : generatedId);
  const messageId = error || helperText ? `${inputId}-msg` : undefined;

  return (
    <div className={`form-field-group ${error ? 'has-error' : ''} ${className}`}>
      {label && (
        <label htmlFor={inputId} className="form-field-label">
          {label} {required && <span className="required-star">*</span>}
        </label>
      )}

      <input
        id={inputId}
        type={type}
        className={`form-field-input ${error ? 'input-error' : ''}`}
        aria-invalid={Boolean(error)}
        aria-describedby={messageId}
        {...props}
      />

      {error ? (
        <span id={messageId} role="alert" className="form-field-error-msg">⚠️ {error}</span>
      ) : helperText ? (
        <span id={messageId} className="form-field-helper-msg">{helperText}</span>
      ) : null}
    </div>
  );
}

/**
 * Reusable select dropdown field
 */
export function SelectField({
  label,
  options = [],
  error,
  helperText,
  id,
  className = '',
  required = false,
  ...props
}) {
  const generatedId = useId();
  const selectId = id || (label ? `${label.toLowerCase().replace(/\s+/g, '-')}-${generatedId}` : generatedId);
  const messageId = error || helperText ? `${selectId}-msg` : undefined;

  return (
    <div className={`form-field-group ${error ? 'has-error' : ''} ${className}`}>
      {label && (
        <label htmlFor={selectId} className="form-field-label">
          {label} {required && <span className="required-star">*</span>}
        </label>
      )}

      <select
        id={selectId}
        className={`form-field-select ${error ? 'input-error' : ''}`}
        aria-invalid={Boolean(error)}
        aria-describedby={messageId}
        {...props}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>

      {error && <span id={messageId} role="alert" className="form-field-error-msg">⚠️ {error}</span>}
      {!error && helperText && <span id={messageId} className="form-field-helper-msg">{helperText}</span>}
    </div>
  );
}

/**
 * Reusable textarea field
 */
export function TextareaField({
  label,
  error,
  helperText,
  id,
  rows = 3,
  className = '',
  required = false,
  ...props
}) {
  const generatedId = useId();
  const textareaId = id || (label ? `${label.toLowerCase().replace(/\s+/g, '-')}-${generatedId}` : generatedId);
  const messageId = error || helperText ? `${textareaId}-msg` : undefined;

  return (
    <div className={`form-field-group ${error ? 'has-error' : ''} ${className}`}>
      {label && (
        <label htmlFor={textareaId} className="form-field-label">
          {label} {required && <span className="required-star">*</span>}
        </label>
      )}

      <textarea
        id={textareaId}
        rows={rows}
        className={`form-field-textarea ${error ? 'input-error' : ''}`}
        aria-invalid={Boolean(error)}
        aria-describedby={messageId}
        {...props}
      />

      {error && <span id={messageId} role="alert" className="form-field-error-msg">⚠️ {error}</span>}
      {!error && helperText && <span id={messageId} className="form-field-helper-msg">{helperText}</span>}
    </div>
  );
}
