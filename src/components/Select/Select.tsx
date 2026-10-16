import React, { useState } from "react";
import "./Select.css";

export type SelectOption = {
  label: string;
  value: string;
};

export type SelectProps = {
  options: SelectOption[];
  value: string | string[];
  onChange: (value: string | string[]) => void;
  label?: string;
  placeholder?: string;
  required?: boolean;
  multiple?: boolean;
  className?: string;
};

const Select = ({
  options,
  value,
  onChange,
  label,
  placeholder = "Vui lòng chọn",
  required = false,
  multiple = false,
  className = "",
}: SelectProps) => {
  const [isOpen, setIsOpen] = useState(false);

  const selectedValues = Array.isArray(value) ? value : value ? [value] : [];

  const selectedOptions = options.filter((option) =>
    selectedValues.includes(option.value),
  );

  const handleSelect = (optionValue: string) => {
    if (multiple) {
      const nextValues = selectedValues.includes(optionValue)
        ? selectedValues.filter((item) => item !== optionValue)
        : [...selectedValues, optionValue];

      onChange(nextValues);
    } else {
      onChange(optionValue);
      setIsOpen(false);
    }
  };

  return (
    <div className={`select-field ${className}`}>
      {label && (
        <label className="select-label">
          {label}
          {required && <span className="select-required"> *</span>}
        </label>
      )}

      <div className="select-control">
        <button
          type="button"
          className={`select-trigger ${isOpen ? "select-trigger-open" : ""}`}
          onClick={() => setIsOpen((prev) => !prev)}
          aria-haspopup="listbox"
          aria-expanded={isOpen}
          aria-required={required}
        >
          <span
            className={`select-value ${
              selectedOptions.length === 0 ? "select-placeholder" : ""
            }`}
          >
            {selectedOptions.length > 0
              ? selectedOptions.map((option) => option.label).join(", ")
              : placeholder}
          </span>

          <span className="select-arrow" aria-hidden="true" />
        </button>

        {isOpen && (
          <>
            <button
              type="button"
              className="select-overlay"
              aria-label="Đóng danh sách lựa chọn"
              onClick={() => setIsOpen(false)}
            />

            <ul
              className="select-options"
              role="listbox"
              aria-multiselectable={multiple}
            >
              {options.map((option) => {
                const isSelected = selectedValues.includes(option.value);

                return (
                  <li key={option.value}>
                    <button
                      type="button"
                      className={`select-option ${
                        isSelected ? "select-option-selected" : ""
                      }`}
                      role="option"
                      aria-selected={isSelected}
                      onClick={() => handleSelect(option.value)}
                    >
                      {multiple && (
                        <span
                          className={`select-checkbox ${
                            isSelected ? "select-checkbox-checked" : ""
                          }`}
                        >
                          {isSelected ? "✓" : ""}
                        </span>
                      )}

                      <span>{option.label}</span>
                    </button>
                  </li>
                );
              })}

              {options.length === 0 && (
                <li className="select-empty">Không có lựa chọn</li>
              )}
            </ul>
          </>
        )}
      </div>
    </div>
  );
};

export default Select;
