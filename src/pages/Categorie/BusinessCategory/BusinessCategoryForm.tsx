import { useContext, useEffect, useState } from "react";
import type { FormEvent, KeyboardEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { BusinessCategoryContext } from "./BusinessCategoryLayout";
import CategoryForm from "../CategoryForm/CategoryForm";
import { createCategoryId } from "../helpers";
import type {
  CategoryErrors,
  CategoryValues,
} from "../CategoryForm/CategoryForm";

import type { Errors } from "../../../utils/validate/validateCommon";
import {
  checkCategoryRequired,
  validateCategoryField,
} from "../../../utils/validate/validateCategory";
import { usePermission } from "../../../hooks/usePermission";

type BusinessCategoryFormProps = {
  mode: "create" | "detail" | "edit";
};

const BUSINESS_CATEGORY_PATH = "/settings/categories/enterprises";

const EMPTY_VALUES: CategoryValues = {
  code: "",
  name: "",
  description: "",
};

// Xử lý thêm mới, xem chi tiết và chỉnh sửa danh mục doanh nghiệp
function BusinessCategoryForm({ mode }: BusinessCategoryFormProps) {
  const navigate = useNavigate();
  const params = useParams();
  const recordId =
    params.businessCategoryId ?? params.enterpriseId ?? params.id;
  const categoryContext = useContext(BusinessCategoryContext);
  const { hasPermission } = usePermission();

  if (!categoryContext) {
    throw new Error(
      "BusinessCategoryForm phải nằm trong BusinessCategoryLayout",
    );
  }

  const { businessCategories, setBusinessCategories } = categoryContext;

  const currentCategory = businessCategories.find(
    (item) => item.id === recordId || item.code === recordId,
  );

  const [values, setValues] = useState<CategoryValues>(EMPTY_VALUES);
  const [errors, setErrors] = useState<CategoryErrors>({});

  // Nạp dữ liệu khi mở trang chi tiết hoặc chỉnh sửa
  useEffect(() => {
    if (mode === "create") {
      setValues(EMPTY_VALUES);
      setErrors({});
      return;
    }

    if (currentCategory) {
      setValues({
        code: currentCategory.code,
        name: currentCategory.name,
        description: currentCategory.description,
      });
      setErrors({});
    }
  }, [mode, currentCategory]);

  // Cập nhật giá trị và kiểm tra lỗi của trường đang nhập
  function handleChange(field: keyof CategoryValues, value: string) {
    setValues((previous) => ({
      ...previous,
      [field]: value,
    }));

    const error = validateCategoryField(field, value, "doanh nghiệp");

    setErrors((previous) => ({
      ...previous,
      [field]: error ?? "",
    }));
  }

  // Kiểm tra mã doanh nghiệp đã tồn tại hay chưa
  function checkDuplicateCode(code: string) {
    return businessCategories.some(
      (item) =>
        item.id !== recordId &&
        item.code !== recordId &&
        item.code.trim().toLowerCase() === code.trim().toLowerCase(),
    );
  }

  // Kiểm tra tên, mã doanh nghiệp và mã trùng lặp
  function validateForm() {
    const nextErrors: Errors = {};

    checkCategoryRequired(nextErrors, values, "doanh nghiệp");

    if (!nextErrors.code && checkDuplicateCode(values.code)) {
      nextErrors.code = "Mã doanh nghiệp đã tồn tại";
    }

    const categoryErrors: CategoryErrors = {
      name: nextErrors.name,
      code: nextErrors.code,
    };

    setErrors(categoryErrors);

    return Object.keys(categoryErrors).every(
      (key) => !categoryErrors[key as keyof CategoryErrors],
    );
  }

  // Xử lý Enter để kiểm tra trường và chuyển focus
  function handleKeyDown(event: KeyboardEvent<HTMLFormElement>) {
    if (event.key !== "Enter") {
      return;
    }

    const target = event.target;

    if (target instanceof HTMLTextAreaElement) {
      return;
    }

    if (!(target instanceof HTMLInputElement)) {
      return;
    }

    if (target.readOnly || target.disabled) {
      return;
    }

    event.preventDefault();

    const fieldName = target.name;
    const value = target.value;

    // Kiểm tra tên doanh nghiệp trước khi chuyển sang mã
    if (fieldName === "name") {
      const nameError = validateCategoryField("name", value, "doanh nghiệp");

      setErrors((previous) => ({
        ...previous,
        name: nameError ?? "",
      }));

      if (nameError) {
        return;
      }

      const codeInput = event.currentTarget.elements.namedItem("code");

      if (codeInput instanceof HTMLInputElement) {
        codeInput.focus();
      }

      return;
    }

    // Kiểm tra mã doanh nghiệp trước khi chuyển sang mô tả
    if (fieldName === "code") {
      const codeError = validateCategoryField("code", value, "doanh nghiệp");

      if (codeError) {
        setErrors((previous) => ({
          ...previous,
          code: codeError,
        }));
        return;
      }

      if (checkDuplicateCode(value)) {
        setErrors((previous) => ({
          ...previous,
          code: "Mã doanh nghiệp đã tồn tại",
        }));
        return;
      }

      setErrors((previous) => ({
        ...previous,
        code: "",
      }));

      const descriptionInput = event.currentTarget.querySelector(
        'textarea[name="description"]',
      );

      if (descriptionInput instanceof HTMLTextAreaElement) {
        descriptionInput.focus();
      }
    }
  }

  // Lưu danh mục doanh nghiệp mới hoặc cập nhật danh mục hiện tại
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!validateForm()) {
      return;
    }

    const savedValues = {
      code: values.code.trim(),
      name: values.name.trim(),
      description: values.description.trim(),
    };

    if (mode === "edit" && currentCategory) {
      setBusinessCategories((previous) =>
        previous.map((item) =>
          item.id === currentCategory.id ? { ...item, ...savedValues } : item,
        ),
      );
    } else if (mode === "create") {
      setBusinessCategories((previous) => [
        ...previous,
        {
          id: createCategoryId(),
          ...savedValues,
        },
      ]);
    }

    navigate(BUSINESS_CATEGORY_PATH);
  }

  // Quay lại danh sách doanh nghiệp
  function handleCancel() {
    navigate(BUSINESS_CATEGORY_PATH);
  }

  // Chuyển từ chi tiết sang chỉnh sửa danh mục doanh nghiệp
  function handleEdit() {
    navigate(`${BUSINESS_CATEGORY_PATH}/${recordId}/edit`);
  }

  // Hiển thị thông báo nếu không tìm thấy danh mục doanh nghiệp
  if (mode !== "create" && !currentCategory) {
    return <p>Không tìm thấy danh mục doanh nghiệp.</p>;
  }

  const title =
    mode === "create"
      ? "Thêm mới doanh nghiệp"
      : mode === "edit"
        ? "Chỉnh sửa doanh nghiệp"
        : "Chi tiết doanh nghiệp";

  return (
    <CategoryForm
      mode={mode}
      title={title}
      itemName="doanh nghiệp"
      values={values}
      errors={errors}
      onChange={handleChange}
      onSubmit={handleSubmit}
      onCancel={handleCancel}
      onEdit={handleEdit}
      canEdit={hasPermission("21.3")}
      onKeyDown={handleKeyDown}
    />
  );
}

export default BusinessCategoryForm;