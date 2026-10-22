import React, { useEffect, useId, useRef, useState } from "react";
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
  name?: string;
  readOnly?: boolean;
  disabled?: boolean;
  id?: string;
};

// Hiển thị Select chọn một hoặc chọn nhiều với checkbox
const Select: React.FC<SelectProps> = ({
  options,
  value,
  onChange,
  label,
  placeholder = "Vui lòng chọn",
  required = false,
  multiple = false,
  className = "",
  name,
  readOnly = false,
  disabled = false,
  id,
}) => {
  const generatedId = useId();
  const selectId = id || generatedId;

  const [isOpen, setIsOpen] = useState(false);
  const [openUp, setOpenUp] = useState(false);

  const controlRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const optionRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const selectedValues = Array.isArray(value) ? value : value ? [value] : [];

  const selectedOptions = options.filter((option) =>
    selectedValues.includes(option.value),
  );

  const displayValue = multiple
    ? selectedOptions.map((option) => option.label).join(", ")
    : selectedOptions[0]?.label || "";

  // Đóng dropdown khi Select bị khóa
  useEffect(() => {
    if (disabled || readOnly) {
      setIsOpen(false);
    }
  }, [disabled, readOnly]);

  //Đóng dropdown khi click bên ngoài hoặc nhấn Escape
  useEffect(() => {
    if (!isOpen) return;

    // Đóng khi click ngoài vùng Select
    const handleOutsideClick = (event: MouseEvent) => {
      if (
        controlRef.current &&
        !controlRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    // Đóng bằng phím Escape
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    };

    // Đóng khi thay đổi kích thước hoặc cuộn trang
    const handleClose = () => {
      setIsOpen(false);
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);
    window.addEventListener("resize", handleClose);
    window.addEventListener("scroll", handleClose, true);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
      window.removeEventListener("resize", handleClose);
      window.removeEventListener("scroll", handleClose, true);
    };
  }, [isOpen]);

  //Tự xác định hướng mở của dropdown
  const handleToggle = () => {
    if (disabled || readOnly) return;

    if (!isOpen && triggerRef.current) {
      const rect = triggerRef.current.getBoundingClientRect();

      const dropdownHeight = Math.min(options.length * 38 + 20, 240);

      const spaceBelow = window.innerHeight - rect.bottom;
      const spaceAbove = rect.top;

      setOpenUp(spaceBelow < dropdownHeight && spaceAbove > spaceBelow);
    }

    setIsOpen((prev) => !prev);
  };

  // Chọn một giá trị hoặc nhiều giá trị
  const handleSelect = (optionValue: string) => {
    if (disabled || readOnly) return;

    if (multiple) {
      const nextValues = selectedValues.includes(optionValue)
        ? selectedValues.filter((item) => item !== optionValue)
        : [...selectedValues, optionValue];

      onChange(nextValues);
    } else {
      onChange(optionValue);
      setIsOpen(false);
      triggerRef.current?.focus();
    }
  };

  // Điều hướng danh sách bằng bàn phím
  const handleOptionKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      optionRefs.current[Math.min(index + 1, options.length - 1)]?.focus();
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();
      optionRefs.current[Math.max(index - 1, 0)]?.focus();
    }

    if (event.key === "Home") {
      event.preventDefault();
      optionRefs.current[0]?.focus();
    }

    if (event.key === "End") {
      event.preventDefault();
      optionRefs.current[options.length - 1]?.focus();
    }
  };

  return (
    <div className={`select-field ${className}`}>
      {label && (
        <label className="select-label" htmlFor={selectId}>
          {label}
          {required && <span className="select-required"> *</span>}
        </label>
      )}

      <div className="select-control" ref={controlRef}>
        <button
          ref={triggerRef}
          id={selectId}
          type="button"
          className={`select-trigger ${isOpen ? "select-trigger-open" : ""}`}
          onClick={handleToggle}
          disabled={disabled}
          aria-disabled={disabled || readOnly}
          aria-haspopup="listbox"
          aria-expanded={isOpen}
          aria-controls={isOpen ? `${selectId}-options` : undefined}
          aria-label={label || placeholder}
          onKeyDown={(event) => {
            if (event.key === "ArrowDown" || event.key === "ArrowUp") {
              if (disabled || readOnly) return;

              event.preventDefault();

              if (!isOpen) {
                handleToggle();
              }
            }
          }}
        >
          <span
            className={`select-value ${
              !displayValue ? "select-placeholder" : ""
            }`}
          >
            {displayValue || placeholder}
          </span>

          <span
            className={`select-arrow ${isOpen ? "select-arrow-open" : ""}`}
            aria-hidden="true"
          />
        </button>

        {/*Dropdown tùy chỉnh cho cả hai chế độ */}
        {isOpen && (
          <div
            id={`${selectId}-options`}
            className={`select-options ${openUp ? "select-options-up" : ""}`}
            role="listbox"
            aria-label={label || placeholder}
            aria-multiselectable={multiple || undefined}
          >
            {options.map((option, index) => {
              const isSelected = selectedValues.includes(option.value);

              return (
                <button
                  key={option.value}
                  ref={(element) => {
                    optionRefs.current[index] = element;
                  }}
                  type="button"
                  className={`select-option ${
                    isSelected ? "select-option-selected" : ""
                  }`}
                  role="option"
                  aria-selected={isSelected}
                  onKeyDown={(event) => handleOptionKeyDown(event, index)}
                  onClick={() => handleSelect(option.value)}
                >
                  {/*Chỉ hiện checkbox khi multiple=true */}
                  {multiple && (
                    <span
                      className={`select-checkbox ${
                        isSelected ? "select-checkbox-checked" : ""
                      }`}
                      aria-hidden="true"
                    >
                      {isSelected ? "✓" : ""}
                    </span>
                  )}

                  <span className="select-option-text">{option.label}</span>
                </button>
              );
            })}

            {options.length === 0 && (
              <div className="select-empty">Không có lựa chọn</div>
            )}
          </div>
        )}

        {/*Lưu giá trị vào form khi có name */}
        {name &&
          !disabled &&
          (multiple ? (
            selectedValues.map((selectedValue) => (
              <input
                key={selectedValue}
                type="hidden"
                name={name}
                value={selectedValue}
              />
            ))
          ) : (
            <input type="hidden" name={name} value={selectedValues[0] || ""} />
          ))}
      </div>
    </div>
  );
};

export default Select;
