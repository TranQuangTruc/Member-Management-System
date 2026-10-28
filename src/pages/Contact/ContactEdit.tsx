
import { useEffect, useState } from "react";
import { useLocation, useNavigate, useOutletContext } from "react-router-dom";
import type { FormEvent } from "react";

import Input from "../../components/Input/Input";
import Button from "../../components/Button/Button";
import type { MainContext } from "../../layouts/MainScreen/MainScreen";
import { createFormKeyDown } from "../../utils/handleFormEnter";

import styles from "./ContactEdit.module.css";

export type ContactInfo = {
  hotline: string;
  website: string;
  fanpage: string;
  email: string;
  address: string;
};

const initialContactInfo: ContactInfo = {
  hotline: "(+84) 283 932 0999",
  website: "www.hca.org.vn",
  fanpage: "HCAVietNam",
  email: "hca@hca.org.vn",
  address:
    "224 Điện Biên Phủ, Phường Võ Thị Sáu, Quận 3, Thành phố Hồ Chí Minh",
};

const contactFields = [
  { name: "hotline", label: "Tổng đài" },
  { name: "website", label: "Website" },
  { name: "fanpage", label: "Fanpage" },
  { name: "email", label: "Email" },
  { name: "address", label: "Địa chỉ" },
] as const;

/** Cho phep chinh sua va cap nhat thong tin lien he. */
const ContactEdit = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const context = useOutletContext<MainContext>();

  const savedInfo = location.state?.contactInfo as
    | ContactInfo
    | undefined;

  const [formData, setFormData] = useState<ContactInfo>(
    () => savedInfo ?? initialContactInfo,
  );
  const [errors, setErrors] = useState<
    Partial<Record<keyof ContactInfo, string>>
  >({});

  // An action ben phai khi dang chinh sua.
  useEffect(() => {
    context.setActions([]);

    return () => context.setActions([]);
  }, [context.setActions]);

  // Cap nhat gia tri cua truong dang nhap.
  const handleChange = (name: keyof ContactInfo, value: string) => {
    setFormData((previous) => ({ ...previous, [name]: value }));
    setErrors((previous) => ({ ...previous, [name]: undefined }));
  };

  // Kiem tra cac truong bat buoc truoc khi cap nhat.
  const validateForm = () => {
    const nextErrors: Partial<Record<keyof ContactInfo, string>> = {};

    contactFields.forEach((field) => {
      if (!formData[field.name].trim()) {
        nextErrors[field.name] = `Vui lòng nhập ${field.label.toLowerCase()}`;
      }
    });

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  // Luu thong tin va quay lai trang xem.
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!validateForm()) return;

    navigate("/settings/contact", {
      state: { contactInfo: formData },
    });
  };

  // Huy cac thay doi va quay lai trang xem.
  const handleCancel = () => {
    navigate("/settings/contact");
  };

  return (
    <div className={`content ${styles["contact-edit-page"]}`}>
      <section className={styles["contact-edit-card"]}>
        <h1 className={styles["contact-edit-title"]}>Liên hệ</h1>

        <form
          className={styles["contact-edit-form"]}
          onSubmit={handleSubmit}
          onKeyDown={createFormKeyDown()}
          noValidate
        >
          <div className={styles["contact-edit-fields"]}>
            {contactFields.map((field) => (
              <Input
                key={field.name}
                id={`contact-edit-${field.name}`}
                name={field.name}
                label={field.label}
                value={formData[field.name]}
                onChange={(value) => handleChange(field.name, value)}
                error={errors[field.name]}
                position="left"
                className={styles["contact-edit-input"]}
              />
            ))}
          </div>

          <div className={styles["contact-edit-actions"]}>
            <Button
              text="Hủy"
              primary={false}
              onClick={handleCancel}
              className={styles["contact-edit-button"]}
            />
            <Button
              text="Cập nhật"
              primary
              type="submit"
              className={styles["contact-edit-button"]}
            />
          </div>
        </form>
      </section>
    </div>
  );
};

export default ContactEdit;
