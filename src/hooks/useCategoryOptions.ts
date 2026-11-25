import { useEffect, useMemo, useState } from "react";
import {
  CategoryItem,
  FieldItem,
  getCertificates,
  getFields,
  getIndustries,
  getMarkets,
  getOrganizations,
  getTargetCustomers,
} from "../services/apiCategory";
import { getClubs } from "../services/apiClub";
import { getListEnterprise } from "../services/apiEnterpriseCustomer";
import type { ClubDto } from "../types/typesClub";
import type { EnterpriseFormValues } from "../types/typesCustomer";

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
  clubs?: boolean;
  organizations?: boolean;
  enterprises?: boolean;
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
    }),
  );
};

const toClubOptions = (list?: ClubDto[] | unknown): SelectOption[] => {
  // Chuyển danh sách câu lạc bộ từ API sang dạng SelectOption chuẩn.
  if (!Array.isArray(list)) return [];
  return list.map((item: { code?: string; nameVi?: string }) => ({
    value: item.code ?? "",
    label: item.nameVi || item.code || "",
  }));
};

const toEnterpriseOptions = (
  list?: EnterpriseFormValues[] | unknown,
): SelectOption[] => {
  // Chuyển danh sách khách hàng doanh nghiệp từ API sang dạng SelectOption chuẩn.
  if (!Array.isArray(list)) return [];
  return list.map((item: { loginCode?: string; nameVi?: string }) => ({
    value: item.loginCode ?? "",
    label: item.nameVi || item.loginCode || "",
  }));
};

export const useCategoryOptions = (config: CategoryOptionsConfig = {}) => {
  // Tải song song chỉ các danh mục được bật cờ và lọc lĩnh vực theo ngành nếu có.
  const needIndustries = Boolean(config.industries);
  const needFields = Boolean(config.fields);
  const needMarkets = Boolean(config.markets);
  const needTargetCustomers = Boolean(config.targetCustomers);
  const needCertificates = Boolean(config.certificates);
  const needClubs = Boolean(config.clubs);
  const needOrganizations = Boolean(config.organizations);
  const needEnterprises = Boolean(config.enterprises);

  const [industries, setIndustries] = useState<SelectOption[]>([]);
  const [allFields, setAllFields] = useState<FieldOption[]>([]);
  const [markets, setMarkets] = useState<SelectOption[]>([]);
  const [targetCustomers, setTargetCustomers] = useState<SelectOption[]>([]);
  const [certificates, setCertificates] = useState<SelectOption[]>([]);
  const [clubs, setClubs] = useState<SelectOption[]>([]);
  const [organizations, setOrganizations] = useState<SelectOption[]>([]);
  const [enterprises, setEnterprises] = useState<SelectOption[]>([]);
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
    if (needClubs) {
      tasks.push({
        run: () => getClubs(controller.signal),
        apply: (data) => setClubs(toClubOptions(data)),
      });
    }
    if (needOrganizations) {
      tasks.push({
        run: () => getOrganizations(undefined, controller.signal),
        apply: (data) => setOrganizations(toOptions(data)),
      });
    }
    if (needEnterprises) {
      tasks.push({
        run: () =>
          getListEnterprise({
            pageNumber: 1,
            pageSize: 1000,
            signal: controller.signal,
          }),
        apply: (data) => setEnterprises(toEnterpriseOptions(data)),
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
    needClubs,
    needOrganizations,
    needEnterprises,
  ]);

  const fields = useMemo(() => {
    // Lọc danh sách lĩnh vực theo mã ngành đang chọn nếu có.
    if (!needFields) return [];
    if (!config.industryCode) return allFields;
    const target = config.industryCode.toLowerCase();
    return allFields.filter(
      (item) =>
        !item.industryCode || item.industryCode.toLowerCase() === target,
    );
  }, [needFields, allFields, config.industryCode]);

  return {
    industries,
    fields,
    markets,
    targetCustomers,
    certificates,
    clubs,
    organizations,
    enterprises,
    loading,
  };
};
