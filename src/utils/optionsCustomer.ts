import type { Option } from "../constants/options";

export type FilterMeta = {
  filterOptions: Option[];
  getLabel: (value?: string | string[]) => string;
};

// Thêm lựa chọn Tất cả với giá trị rỗng vào đầu danh sách options.
export const withAllOption = (
  options: Option[],
  allLabel = "Tất cả",
): Option[] => [{ label: allLabel, value: "" }, ...options];

// Tạo danh sách lựa chọn bộ lọc kèm Tất cả và hàm tra cứu nhãn theo mã.
export const buildFilterMeta = (
  options: Option[],
  allLabel = "Tất cả",
): FilterMeta => {
  // Đóng gói options có lựa chọn Tất cả cùng hàm tra cứu getLabel cho chuỗi hoặc mảng mã.
  const labelMap = new Map(options.map((item) => [item.value, item.label]));

  return {
    filterOptions: [{ label: allLabel, value: "" }, ...options],
    getLabel: (value?: string | string[]) => {
      if (Array.isArray(value)) {
        return value.map((v) => labelMap.get(v) || v).join(", ");
      }
      return value ? labelMap.get(value) || value : "";
    },
  };
};

// Tìm nhãn hiển thị tương ứng với mã giá trị.
export const labelOf = (options: Option[], value: string): string =>
  options.find((option) => option.value === value)?.label ?? "";
