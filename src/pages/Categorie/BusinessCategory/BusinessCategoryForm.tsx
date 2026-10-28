
import { useContext, useEffect, useState } from "react";
import type { FormEvent, KeyboardEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { BusinessCategoryContext } from "./BusinessCategoryLayout";
import CategoryForm from "../CategoryForm/CategoryForm";
import type {
  CategoryErrors,
  CategoryValues,
} from "../CategoryForm/CategoryForm";

type BusinessCategoryFormProps = {
  mode: "create" | "detail" | "edit";
};

// Xu ly them moi, xem chi tiet va chinh sua danh muc doanh nghiep
function BusinessCategoryForm({ mode }: BusinessCategoryFormProps) {
  const navigate = useNavigate();
  const { businessCategoryId } = useParams();
  const categoryContext = useContext(BusinessCategoryContext);

  if (!categoryContext) {
    throw new Error(
      "BusinessCategoryForm phai nam trong BusinessCategoryLayout"
    );
  }

  const { businessCategories, setBusinessCategories } = categoryContext;

  const currentCategory = businessCategories.find(
    (item) => item.id === businessCategoryId
  );

  const [values, setValues] = useState<CategoryValues>({
    code: "",
    name: "",
    description: "",
  });

  const [errors, setErrors] = useState<CategoryErrors>({});

  // Nap du lieu khi xem chi tiet hoac chinh sua
  useEffect(() => {
    if (mode !== "create" && currentCategory) {
      setValues({
        code: currentCategory.code,
        name: currentCategory.name,
        description: currentCategory.description,
      });
    }
  }, [mode, currentCategory]);

  // Cap nhat gia tri cua mot truong
  function handleChange(
    field: keyof CategoryValues,
    value: string
  ) {
    setValues((previous) => ({
      ...previous,
      [field]: value,
    }));

    setErrors((previous) => ({
      ...previous,
      [field]: undefined,
    }));
  }

  // Kiem tra du lieu va luu danh muc doanh nghiep
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const nextErrors: CategoryErrors = {};

    if (!values.name.trim()) {
      nextErrors.name = "Vui lòng nhập tên doanh nghiệp";
    }

    if (!values.code.trim()) {
      nextErrors.code = "Vui lòng nhập mã doanh nghiệp";
    }

    const duplicateCode = businessCategories.some(
      (item) =>
        item.code.trim().toLowerCase() ===
          values.code.trim().toLowerCase() &&
        item.id !== businessCategoryId
    );

    if (values.code.trim() && duplicateCode) {
      nextErrors.code = "Mã doanh nghiệp đã tồn tại";
    }

    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    if (mode === "edit" && currentCategory) {
      setBusinessCategories((previous) =>
        previous.map((item) =>
          item.id === currentCategory.id
            ? { ...item, ...values }
            : item
        )
      );
    }

    if (mode === "create") {
      setBusinessCategories((previous) => [
        ...previous,
        {
          id: crypto.randomUUID(),
          ...values,
        },
      ]);
    }

    navigate("/7");
  }

  // Xu ly Enter de chuyen truong hoac gui form
  function handleKeyDown(event: KeyboardEvent<HTMLFormElement>) {
    if (event.key !== "Enter") {
      return;
    }

    const target = event.target as HTMLElement;

    if (target.tagName === "TEXTAREA") {
      return;
    }

    if (target.tagName !== "INPUT") {
      return;
    }

    event.preventDefault();

    const inputs = Array.from(
      event.currentTarget.querySelectorAll<HTMLInputElement>(
        "input:not([readonly])"
      )
    );

    const currentIndex = inputs.indexOf(target as HTMLInputElement);

    if (currentIndex >= 0 && currentIndex < inputs.length - 1) {
      inputs[currentIndex + 1].focus();
    } else if (currentIndex === inputs.length - 1) {
      event.currentTarget.requestSubmit();
    }
  }

  // Quay lai danh sach doanh nghiep
  function handleCancel() {
    navigate("/7");
  }

  // Mo trang chinh sua danh muc doanh nghiep
  function handleEdit() {
    navigate(`/7/${businessCategoryId}/edit`);
  }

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
      onKeyDown={handleKeyDown}
    />
  );
}

export default BusinessCategoryForm;
