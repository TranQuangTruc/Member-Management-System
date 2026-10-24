import React, { useId } from "react";
import "./Input.css";

export type InputProps = {
  value: string;
  onChange: (value: string) => void;
  type?: React.HTMLInputTypeAttribute;
  name?: string;
  id?: string;
  label?: string;
  placeholder?: string;
  required?: boolean;
  readOnly?: boolean;
  error?: string;
  className?: string;
  position?: "left" | "top";
};

/* Hiển thị ô nhập có nhãn liên kết truy cập được và giữ API onChange hiện có. */
const Input = ({
  value,
  onChange,
  type = "text",
  name,
  id,
  label,
  placeholder,
  required = false,
  readOnly = false,
  error,
  className = "",
  position = "left",
}: InputProps) => {
  const generatedId = useId();
  const inputId = id ?? generatedId;

  return (
    <div className={`input-field input-position-${position} ${className}`}>
      {label && (
        <label className="input-label" htmlFor={inputId}>
          {label}
          {required && <span className="input-required"> *</span>}
        </label>
      )}

      <div className="input-control">
        <input
          className={`input-element ${error ? "input-error" : ""} ${
            value ? "input-filled" : ""
          }`}
          id={inputId}
          type={type}
          name={name}
          value={value}
          placeholder={readOnly ? undefined : placeholder}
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
