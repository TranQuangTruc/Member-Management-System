import React from "react";
import "./Radio.css";

export type RadioOption = {
  label: string;
  value: string;
};

export type RadioProps = {
  options: RadioOption[];
  value: string;
  onChange: (value: string) => void;
  name: string;
  label?: string;
  required?: boolean;
  readOnly?: boolean;
  className?: string;
};

const Radio = ({
  options,
  value,
  onChange,
  name,
  label,
  required = false,
  readOnly = false,
  className = "",
}: RadioProps) => {
  const handleChange = (optionValue: string) => {
    if (readOnly) return;
    onChange(optionValue);
  };

  return (
    <div className={`radio-field ${className}`}>
      {label && (
        <label className="radio-label">
          {label}
          {required && <span className="radio-required"> *</span>}
        </label>
      )}

      <div
        className="radio-options"
        role="radiogroup"
        aria-label={label || name}
        aria-readonly={readOnly || undefined}
      >
        {options.map((option) => (
          <label
            className={`radio-option ${readOnly ? "radio-option--readonly" : ""}`}
            key={option.value}
          >
            <input
              className="radio-input"
              type="radio"
              name={name}
              value={option.value}
              checked={value === option.value}
              required={required}
              aria-readonly={readOnly || undefined}
              onClick={(e) => {
                if (readOnly) e.preventDefault();
              }}
              onChange={() => handleChange(option.value)}
            />

            <span className="radio-circle" aria-hidden="true" />

            <span className="radio-option-label">{option.label}</span>
          </label>
        ))}
      </div>
    </div>
  );
};

export default Radio;
