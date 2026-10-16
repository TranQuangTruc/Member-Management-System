import React from "react";
import "./Input.css";

export type InputProps = {
  value: string;
  onChange: (value: string) => void;
  label?: string;
  placeholder?: string;
  required?: boolean;
  readOnly?: boolean;
  error?: string;
  className?: string;
  position?: "left" | "top";
};

const Input = ({
  value,
  onChange,
  label,
  placeholder,
  required = false,
  readOnly = false,
  error,
  className = "",
  position = "left",
}: InputProps) => {
  return (
    <div className={`input-field input-position-${position} ${className}`}>
      {label && (
        <label className="input-label">
          {label}
          {required && <span className="input-required"> *</span>}
        </label>
      )}

      <div className="input-control">
        <input
          className={`input-element ${error ? "input-error" : ""} ${
            value ? "input-filled" : ""
          }`}
          type="text"
          value={value}
          placeholder={placeholder}
          required={required}
          readOnly={readOnly}
          aria-invalid={Boolean(error)}
          onChange={(event) => onChange(event.target.value)}
        />

        {error && <span className="input-error-message">{error}</span>}
      </div>
    </div>
  );
};

export default Input;
