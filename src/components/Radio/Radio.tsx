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
  className?: string;
};

const Radio = ({
  options,
  value,
  onChange,
  name,
  label,
  required = false,
  className = "",
}: RadioProps) => {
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
      >
        {options.map((option) => (
          <label className="radio-option" key={option.value}>
            <input
              className="radio-input"
              type="radio"
              name={name}
              value={option.value}
              checked={value === option.value}
              required={required}
              onChange={() => onChange(option.value)}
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
