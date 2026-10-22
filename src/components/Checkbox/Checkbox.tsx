
import type { ChangeEvent } from "react";
import "./Checkbox.css";

export type CheckboxSize = "small" | "medium" | "large";

export interface CheckboxProps {
  checked?: boolean;
  onChange?: (event: ChangeEvent<HTMLInputElement>) => void;
  defaultChecked?: boolean;
  label?: string;
  disabled?: boolean;
  name?: string;
  value?: string;
  required?: boolean;
  className?: string;
  id?: string;
  size?: CheckboxSize;
}

function Checkbox({
  checked,
  onChange,
  defaultChecked,
  label,
  disabled = false,
  name,
  value,
  required = false,
  className = "",
  id,
  size = "medium",
}: CheckboxProps) {
  return (
    <label
      className={`checkbox ${disabled ? "checkbox--disabled" : ""} ${className}`}
      htmlFor={id}
    >
      <input
        className={`checkbox__input checkbox__input--${size}`}
        type="checkbox"
        id={id}
        name={name}
        value={value}
        checked={checked}
        defaultChecked={defaultChecked}
        disabled={disabled}
        required={required}
        onChange={onChange}
      />

      {label && <span className="checkbox__label">{label}</span>}
    </label>
  );
}

export default Checkbox;
