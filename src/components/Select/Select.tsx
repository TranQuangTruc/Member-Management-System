import React, { useId, useRef, useState, useEffect } from "react"; // SỬA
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

  // THÊM
  name?: string;
  readOnly?: boolean;
  disabled?: boolean;
  id?: string;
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

  // thêm
  name,
  readOnly = false,
  disabled = false,
  id,
}: SelectProps) => {
  const generatedId = useId();
  const selectId = id || generatedId;
  const [isOpen, setIsOpen] = useState(false);
  const controlRef = useRef<HTMLDivElement>(null);

  const selectedValues = Array.isArray(value) ? value : value ? [value] : [];

  const selectedOptions = options.filter((option) =>
    selectedValues.includes(option.value),
  );

  // thêm
  const selectValue = multiple ? selectedValues : selectedValues[0] || "";

  // thêm
  useEffect(() => {
    if (disabled || readOnly) {
      setIsOpen(false);
    }
  }, [disabled, readOnly]);

  // thêm
  useEffect(() => {
    if (!isOpen) return;

    const handleOutsideClick = (event: MouseEvent) => {
      if (
        controlRef.current &&
        !controlRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [isOpen]);

  const handleSelect = (optionValue: string) => {
    //thêm
    if (disabled || readOnly) return;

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

  const handleNativeChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    //thêm
    if (disabled || readOnly) return;

    if (multiple) {
      const values = Array.from(
        event.target.selectedOptions,
        (option) => option.value,
      );

      onChange(values);
    } else {
      onChange(event.target.value);
    }
  };

  return (
    <div className={`select-field ${className}`}>
      {label && (
        // sửa
        <label className="select-label" htmlFor={selectId}>
          {label}
          {required && <span className="select-required"> *</span>}
        </label>
      )}

      <div className="select-control" ref={controlRef}>
        {!multiple ? (
          <>
            <select
              id={selectId}
              name={name}
              className={`select-trigger ${
                !selectValue ? "select-trigger-placeholder" : ""
              }`}
              value={selectValue}
              onChange={handleNativeChange}
              required={required}
              disabled={disabled}
              aria-readonly={readOnly}
              onMouseDown={(event) => {
                if (readOnly) event.preventDefault();
              }}
              onKeyDown={(event) => {
                if (readOnly && event.key !== "Tab") {
                  event.preventDefault();
                }
              }}
            >
              <option value="" disabled={required}>
                {placeholder}
              </option>

              {options.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>

            <span className="select-arrow" aria-hidden="true" />
          </>
        ) : (
          <>
            <select
              id={selectId}
              name={name}
              className="select-native-multiple"
              value={selectedValues}
              onChange={handleNativeChange}
              multiple
              required={required}
              disabled={disabled}
              aria-readonly={readOnly}
              tabIndex={-1}
            >
              {options.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>

            <button
              type="button"
              className={`select-trigger select-custom-trigger ${
                isOpen ? "select-trigger-open" : ""
              }`}
              onClick={() => {
                if (!disabled && !readOnly) {
                  setIsOpen((prev) => !prev);
                }
              }}
              disabled={disabled}
              aria-expanded={isOpen}
              aria-haspopup="listbox"
              //Liên kết nút với danh sách lựa chọn
              aria-controls={`${selectId}-options`}
              aria-readonly={readOnly}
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

              <span className="select-arrow-custom" aria-hidden="true" />
            </button>

            {isOpen && (
              <div
                id={`${selectId}-options`}
                className="select-options"
                role="listbox"
                aria-multiselectable="true"
                aria-label={label || placeholder}
              >
                {options.map((option) => {
                  const isSelected = selectedValues.includes(option.value);

                  return (
                    <button
                      type="button"
                      key={option.value}
                      className={`select-option ${
                        isSelected ? "select-option-selected" : ""
                      }`}
                      role="option"
                      aria-selected={isSelected}
                      onClick={() => handleSelect(option.value)}
                    >
                      <span
                        className={`select-checkbox ${
                          isSelected ? "select-checkbox-checked" : ""
                        }`}
                      >
                        {isSelected ? "✓" : ""}
                      </span>

                      <span>{option.label}</span>
                    </button>
                  );
                })}

                {options.length === 0 && (
                  <div className="select-empty">Không có lựa chọn</div>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default Select;
