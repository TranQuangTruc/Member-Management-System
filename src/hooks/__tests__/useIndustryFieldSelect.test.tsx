import { renderHook, act } from "@testing-library/react";
import { useIndustryFieldSelect } from "../useIndustryFieldSelect";
import type { FieldOption } from "../useCategoryOptions";

const mockFields: FieldOption[] = [
  { value: "LV001", label: "Trí tuệ nhân tạo", industryCode: "CN001" },
  { value: "LV002", label: "Phần mềm giáo dục", industryCode: "GD003" },
];

describe("useIndustryFieldSelect", () => {
  // Kiểm tra chọn Lĩnh vực trước tự động điền Ngành cha tương ứng.
  test("chọn Lĩnh vực tự động điền Ngành cha tương ứng", () => {
    const onIndustryChange = jest.fn();
    const onFieldChange = jest.fn();

    const { result } = renderHook(() =>
      useIndustryFieldSelect({
        fields: mockFields,
        industry: "",
        field: "",
        onIndustryChange,
        onFieldChange,
      }),
    );

    act(() => {
      result.current.handleFieldChange("LV001");
    });

    expect(onFieldChange).toHaveBeenCalledWith("LV001");
    expect(onIndustryChange).toHaveBeenCalledWith("CN001");
  });

  // Kiểm tra đổi Ngành khác với Ngành cha của Lĩnh vực đang chọn sẽ xóa Lĩnh vực.
  test("đổi Ngành khác tự động xóa Lĩnh vực không còn phù hợp", () => {
    const onIndustryChange = jest.fn();
    const onFieldChange = jest.fn();

    const { result } = renderHook(() =>
      useIndustryFieldSelect({
        fields: mockFields,
        industry: "CN001",
        field: "LV001",
        onIndustryChange,
        onFieldChange,
      }),
    );

    act(() => {
      result.current.handleIndustryChange("GD003");
    });

    expect(onIndustryChange).toHaveBeenCalledWith("GD003");
    expect(onFieldChange).toHaveBeenCalledWith("");
  });

  // Kiểm tra chế độ readOnly chặn mọi thay đổi.
  test("không gọi callback khi đang ở chế độ readOnly", () => {
    const onIndustryChange = jest.fn();
    const onFieldChange = jest.fn();

    const { result } = renderHook(() =>
      useIndustryFieldSelect({
        fields: mockFields,
        industry: "",
        field: "",
        readOnly: true,
        onIndustryChange,
        onFieldChange,
      }),
    );

    act(() => {
      result.current.handleIndustryChange("CN001");
      result.current.handleFieldChange("LV001");
    });

    expect(onIndustryChange).not.toHaveBeenCalled();
    expect(onFieldChange).not.toHaveBeenCalled();
  });
});

