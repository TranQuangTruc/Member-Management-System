import { useId, type ReactNode, type Dispatch, type SetStateAction } from "react";
import Input from "../../components/Input/Input";
import Select from "../../components/Select/Select";
import Radio from "../../components/Radio/Radio";
import Button from "../../components/Button/Button";
import ContactFields from "../../features/Customers/ContactFields/ContactFields";
import FormSection from "../../features/Customers/FormSection/FormSection";
import type { Contact, Errors } from "../../types/typesCustomer";
import type { Option } from "../../data/options.mock";
import { emptyContact } from "../../data/customers.mock";
import { createFormKeyDown } from "../../utils/handleFormEnter";
import { clubDate } from "../../utils/club";
import plusIcon from "../../assets/icons/Component1.svg";
import inputStyles from "../../components/Input/Input.module.css";
import styles from "./Club.module.css";

export type Field = {
  name: string;
  label: string;
  type?: "text" | "date" | "email" | "tel" | "radio" | "select";
  required?: boolean;
  options?: Option[];
  multiple?: boolean;
  placeholder?: string;
};
type FieldsProps = {
  fields: Field[];
  values: object;
  errors: Errors;
  readOnly: boolean;
  onChange: (name: string, value: string | string[]) => void;
};

// Render các schema riêng bằng controls chung; không sao chép form giữa các chế độ.
export const FormFields = ({ fields, values, errors, readOnly, onChange }: FieldsProps) => {
  const prefix = useId();
  return (
    <>
      {fields.map((field) => {
        const value = (values as Record<string, unknown>)[field.name];
        const text = typeof value === "string" ? value : "";
        const id = `${prefix}-${field.name}`;
        if (field.type === "radio")
          return (
            <Radio
              key={field.name}
              name={field.name}
              label={field.label}
              value={text}
              options={field.options ?? []}
              onChange={(next) => onChange(field.name, next)}
              required={field.required}
              readOnly={readOnly}
              error={errors[field.name]}
            />
          );
        if (field.type === "select")
          return (
            <div key={field.name}>
              <Select
                id={id}
                name={field.name}
                label={field.label}
                value={Array.isArray(value) ? value : text}
                options={field.options ?? []}
                multiple={field.multiple}
                readOnly={readOnly}
                required={field.required}
                placeholder={field.placeholder ?? `Chọn ${field.label.toLowerCase()}`}
                onChange={(next) => onChange(field.name, next)}
              />
              {errors[field.name] && (
                <span className={inputStyles["input-error-message"]} role="alert">
                  {errors[field.name]}
                </span>
              )}
            </div>
          );
        return (
          <Input
            key={field.name}
            id={id}
            name={field.name}
            label={field.label}
            value={readOnly && field.type === "date" ? clubDate(text) : text}
            type={readOnly ? "text" : (field.type ?? "text")}
            readOnly={readOnly}
            required={field.required}
            placeholder={field.placeholder ?? `Nhập ${field.label.toLowerCase()}`}
            error={errors[field.name]}
            onChange={(next) => onChange(field.name, next)}
          />
        );
      })}
    </>
  );
};

type ContactsProps = {
  title: string;
  values: Contact[];
  onChange: (values: Contact[]) => void;
  errors: Errors;
  readOnly: boolean;
  required?: Array<keyof Contact>;
};
// Tái sử dụng nhóm ContactFields cho mọi liên hệ và chỉ thêm dòng khi người dùng yêu cầu.
export const ClubContacts = ({
  title,
  values,
  onChange,
  errors,
  readOnly,
  required,
}: ContactsProps) => (
  <FormSection title={title}>
    {values.map((contact, index) => (
      <ContactFields
        key={index}
        value={contact}
        fieldKey={`contacts.${index}`}
        errors={errors}
        readOnly={readOnly}
        required={required}
        onChange={(field, value) =>
          onChange(values.map((item, row) => (row === index ? { ...item, [field]: value } : item)))
        }
      />
    ))}
    {!readOnly && (
      <div className={styles["contact-add"]}>
        <button
          type="button"
          className={styles["add-contact"]}
          onClick={() => onChange([...values, emptyContact()])}
        >
          <img src={plusIcon} alt="" />
          Thêm người phụ trách
        </button>
      </div>
    )}
  </FormSection>
);

type ShellProps = {
  title: string;
  readOnly: boolean;
  errors: Errors;
  setErrors: Dispatch<SetStateAction<Errors>>;
  validate: () => Errors;
  onSave?: () => string | undefined;
  onClose: () => void;
  children: ReactNode;
  className?: string;
  saveLabel?: string;
};
// Chung vỏ form, submit và điều hướng bàn phím; giữ validation ở từng nghiệp vụ Club.
export const FormShell = ({
  title,
  readOnly,
  errors,
  setErrors,
  validate,
  onSave,
  onClose,
  children,
  className = "",
  saveLabel = "Thêm",
}: ShellProps) => {
  // Enter chỉ hiện lỗi của trường đang nhập.
  const validateField = (name: string) => {
    const error = validate()[name];
    setErrors((current) => {
      const next = { ...current };
      if (error) next[name] = error;
      else delete next[name];
      return next;
    });
    return !error;
  };
  return (
    <form
      className={`content ${styles["form-card"]} ${className}`}
      noValidate
      onKeyDown={createFormKeyDown({ validateField })}
      onSubmit={(event) => {
        event.preventDefault();
        if (readOnly) return;
        const checked = validate();
        setErrors(checked);
        if (Object.keys(checked).length) return;
        const error = onSave?.();
        if (error) setErrors({ submit: error });
      }}
    >
      <h1 className="h1">{title}</h1>
      {children}
      {errors.submit && (
        <p className={inputStyles["input-error-message"]} role="alert">
          {errors.submit}
        </p>
      )}
      <div className={styles["form-footer"]}>
        <Button text={readOnly ? "Đóng" : "Hủy"} primary={false} onClick={onClose} />
        {!readOnly && <Button text={saveLabel} type="submit" />}
      </div>
    </form>
  );
};
