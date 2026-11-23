import { useEffect, useState } from "react";
import {
  getCertificates,
  getFields,
  getIndustries,
  getMarkets,
  getTargetCustomers,
} from "../services/categoryService";

export type SelectOption = {
  label: string;
  value: string;
};

const toOptions = (list: unknown): SelectOption[] => {
  if (!Array.isArray(list)) return [];
  return list.map((item: { code?: string; name?: string }) => ({
    value: item.code ?? "",
    label: item.name ?? item.code ?? "",
  }));
};

export const useCategoryOptions = (selectedIndustryCode?: string) => {
  const [industries, setIndustries] = useState<SelectOption[]>([]);
  const [fields, setFields] = useState<SelectOption[]>([]);
  const [markets, setMarkets] = useState<SelectOption[]>([]);
  const [targetCustomers, setTargetCustomers] = useState<SelectOption[]>([]);
  const [certificates, setCertificates] = useState<SelectOption[]>([]);

  useEffect(() => {
    let active = true;

    const loadStaticCategories = async () => {
      const [ind, mkt, tgt, cert] = await Promise.allSettled([
        getIndustries(),
        getMarkets(),
        getTargetCustomers(),
        getCertificates(),
      ]);

      if (!active) return;

      setIndustries(ind.status === "fulfilled" ? toOptions(ind.value) : []);
      setMarkets(mkt.status === "fulfilled" ? toOptions(mkt.value) : []);
      setTargetCustomers(tgt.status === "fulfilled" ? toOptions(tgt.value) : []);
      setCertificates(cert.status === "fulfilled" ? toOptions(cert.value) : []);
    };

    void loadStaticCategories();
    return () => {
      active = false;
    };
  }, []);

  // Load danh sách Lĩnh vực (có lọc theo mã Ngành đang chọn nếu có)
  useEffect(() => {
    const controller = new AbortController();

    getFields({
      industryCode: selectedIndustryCode || undefined,
      signal: controller.signal,
    })
      .then((res) => {
        setFields(toOptions(res));
      })
      .catch((err) => {
        if ((err as Error)?.name !== "AbortError") {
          setFields([]);
        }
      });

    return () => {
      controller.abort();
    };
  }, [selectedIndustryCode]); // <-- Đảm bảo đóng ngoặc useEffect ở đây

  return {
    industries,
    fields,
    markets,
    targetCustomers,
    certificates,
  };
};