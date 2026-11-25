import { useEffect, useMemo, useState } from "react";
import {
  CategoryItem,
  FieldItem,
  getCertificates,
  getFields,
  getIndustries,
  getMarkets,
  getTargetCustomers,
} from "../services/apiCategory";

export type SelectOption = {
  label: string;
  value: string;
};

export type FieldOption = SelectOption & {
  industryCode?: string;
};

export type CategoryOptionsConfig = {
  industries?: boolean;
  fields?: boolean;
  markets?: boolean;
  targetCustomers?: boolean;
  certificates?: boolean;
  industryCode?: string;
};

const toOptions = (list?: CategoryItem[] | unknown): SelectOption[] => {
  // Chuyển danh sách danh mục thô từ API sang dạng SelectOption chuẩn.
  if (!Array.isArray(list)) return [];
  return list.map((item: { code?: string; name?: string }) => ({
    value: item.code ?? "",
    label: item.name ?? item.code ?? "",
  }));
};

const toFieldOptions = (list?: FieldItem[] | unknown): FieldOption[] => {
  // Chuyển danh sách lĩnh vực từ API sang dạng FieldOption có kèm mã ngành cha.
  if (!Array.isArray(list)) return [];
  return list.map(
    (item: { code?: string; name?: string; industryCode?: string }) => ({
      value: item.code ?? "",
      label: item.name ?? item.code ?? "",
      industryCode: item.industryCode,
    })
  );
};

export const useCategoryOptions = (config: CategoryOptionsConfig = {}) => {
  // Tải song song chỉ các danh mục được bật cờ và lọc lĩnh vực theo ngành nếu có.
  const needIndustries = Boolean(config.industries);
  const needFields = Boolean(config.fields);
  const needMarkets = Boolean(config.markets);
  const needTargetCustomers = Boolean(config.targetCustomers);
  const needCertificates = Boolean(config.certificates);

  const [industries, setIndustries] = useState<SelectOption[]>([]);
  const [allFields, setAllFields] = useState<FieldOption[]>([]);
  const [markets, setMarkets] = useState<SelectOption[]>([]);
  const [targetCustomers, setTargetCustomers] = useState<SelectOption[]>([]);
  const [certificates, setCertificates] = useState<SelectOption[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Chỉ gọi API cho các danh mục có cờ bằng true và hủy khi unmount.
    const controller = new AbortController();
    const tasks: Array<{
      run: () => Promise<unknown[]>;
      apply: (data: unknown[]) => void;
    }> = [];

    if (needIndustries) {
      tasks.push({
        run: () => getIndustries(undefined, controller.signal),
        apply: (data) => setIndustries(toOptions(data)),
      });
    }
    if (needFields) {
      tasks.push({
        run: () => getFields({ signal: controller.signal }),
        apply: (data) => setAllFields(toFieldOptions(data)),
      });
    }
    if (needMarkets) {
      tasks.push({
        run: () => getMarkets(undefined, controller.signal),
        apply: (data) => setMarkets(toOptions(data)),
      });
    }
    if (needTargetCustomers) {
      tasks.push({
        run: () => getTargetCustomers(undefined, controller.signal),
        apply: (data) => setTargetCustomers(toOptions(data)),
      });
    }
    if (needCertificates) {
      tasks.push({
        run: () => getCertificates(undefined, controller.signal),
        apply: (data) => setCertificates(toOptions(data)),
      });
    }
    if (tasks.length === 0) {
      setLoading(false);
      return;
    }
    setLoading(true);
    Promise.allSettled(tasks.map((task) => task.run())).then((results) => {
      if (controller.signal.aborted) return;
      results.forEach((result, index) => {
        tasks[index].apply(result.status === "fulfilled" ? result.value : []);
      });
      setLoading(false);
    });
    return () => controller.abort();
  }, [
    needIndustries,
    needFields,
    needMarkets,
    needTargetCustomers,
    needCertificates,
  ]);

  const fields = useMemo(() => {
    // Lọc danh sách lĩnh vực theo mã ngành đang chọn nếu có.
    if (!needFields) return [];
    if (!config.industryCode) return allFields;
    const target = config.industryCode.toLowerCase();
    return allFields.filter(
      (item) => !item.industryCode || item.industryCode.toLowerCase() === target
    );
  }, [needFields, allFields, config.industryCode]);

  return {
    industries,
    fields,
    markets,
    targetCustomers,
    certificates,
    loading,
  };
};
