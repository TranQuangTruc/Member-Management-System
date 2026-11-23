import {
  mapFormToApiPartner,
  mapApiToFormPartner,
  getEnterpriseNumber,
  getInternationalNumber,
} from "../mapperPartner";
import {
  CustomerPartner,
  IndividualPartner,
} from "../../../services/generated";
import type { Partner } from "../../../types/typesPartner";

describe("Tab 4: Đối Tác - mapperPartner.ts (Kiểm thử tìm lỗi & Biên)", () => {
  // ---------------------------------------------------------------------------
  // 1. mapFormToApiPartner
  // ---------------------------------------------------------------------------
  describe("mapFormToApiPartner() - Chuyển đổi Form UI sang API Payload", () => {
    test("1.1 Đối tác doanh nghiệp: map sang CustomerPartner với trường nameVi chuẩn OpenAPI", () => {
      const companyPartner: Partner = {
        loginCode: "DT001",
        cardCode: "THE_DT01",
        name: "Sở Thông tin và Truyền thông TP.HCM",
        partnerType: "company",
        category: "vn",
        isActive: true,
      };

      const payload = mapFormToApiPartner(companyPartner) as CustomerPartner;
      expect(payload.loginCode).toBe("DT001");
      expect(payload.nameVi).toBe("Sở Thông tin và Truyền thông TP.HCM");
      expect(payload.isInternational).toBe(false);
      expect(payload.isOperating).toBe(true);
      expect((payload as any).partnerName).toBeUndefined(); // Không được còn trường tự chế
    });

    test("1.2 Đối tác cá nhân: map sang IndividualPartner với trường fullName chuẩn OpenAPI", () => {
      const indPartner: Partner = {
        loginCode: "DT002",
        cardCode: "THE_DT02",
        name: "Ông John Smith",
        partnerType: "individual",
        category: "intl",
        isActive: false,
      };

      const payload = mapFormToApiPartner(indPartner) as IndividualPartner;
      expect(payload.loginCode).toBe("DT002");
      expect(payload.fullName).toBe("Ông John Smith");
      expect(payload.isInternational).toBe(true);
      expect(payload.isOperating).toBe(false);
      expect((payload as any).nameVi).toBeUndefined();
    });

    test("1.3 Cắt khoảng trắng (Trim): Tên đối tác và mã đăng nhập có khoảng trắng", () => {
      const partner: Partner = {
        loginCode: "  DT003  ",
        cardCode: "",
        name: "  Hiệp hội Doanh nghiệp  ",
        partnerType: "company",
        category: "vn",
        isActive: true,
      };

      const payload = mapFormToApiPartner(partner) as CustomerPartner;
      expect(payload.loginCode).toBe("DT003");
      expect(payload.nameVi).toBe("Hiệp hội Doanh nghiệp");
    });
  });

  // ---------------------------------------------------------------------------
  // 2. mapApiToFormPartner
  // ---------------------------------------------------------------------------
  describe("mapApiToFormPartner() - Chuyển đổi API Response sang Form UI", () => {
    test("2.1 Nhận diện CustomerPartner: Lấy nameVi gán vào name, partnerType = company", () => {
      const apiComp: CustomerPartner = {
        loginCode: "DT001",
        cardCode: "THE_DT01",
        nameVi: "Trung tâm Xúc tiến Thương mại",
        headOffice: "TP.HCM",
        leaderEmail: "contact@itpc.gov.vn",
        isOperating: true,
        isInternational: false,
      };

      const form = mapApiToFormPartner(apiComp);
      expect(form.loginCode).toBe("DT001");
      expect(form.name).toBe("Trung tâm Xúc tiến Thương mại");
      expect(form.partnerType).toBe("company");
      expect(form.category).toBe("vn");
      expect(form.isActive).toBe(true);
    });

    test("2.2 Nhận diện IndividualPartner: Lấy fullName gán vào name, partnerType = individual", () => {
      const apiInd: IndividualPartner = {
        loginCode: "DT002",
        cardCode: "THE_DT02",
        fullName: "Bà Nguyễn Thị Mai",
        email: "mai.nguyen@global.org",
        isOperating: false,
        isInternational: true,
      };

      const form = mapApiToFormPartner(apiInd);
      expect(form.loginCode).toBe("DT002");
      expect(form.name).toBe("Bà Nguyễn Thị Mai");
      expect(form.partnerType).toBe("individual");
      expect(form.category).toBe("intl");
      expect(form.isActive).toBe(false);
    });

    test("2.3 CHỐT CHẶN DỮ LIỆU RỖNG / NULL TỪ BACKEND: Backend trả object rỗng -> Form nhận giá trị an toàn, không văng lỗi", () => {
      const emptyApi = {} as CustomerPartner;
      const form = mapApiToFormPartner(emptyApi);

      expect(form.loginCode).toBe("");
      expect(form.name).toBe("");
      expect(form.category).toBe("vn");
      expect(form.isActive).toBe(false);
    });

    test("2.4 CHỐT CHẶN ĐỐI TÁC CÓ nameVi RỖNG: CustomerPartner có nameVi = '' -> Phải nhận diện đúng Doanh nghiệp", () => {
      const apiComp: CustomerPartner = {
        loginCode: "DT009",
        nameVi: "", // Trường rỗng
        headOffice: "HN",
        leaderEmail: "test@hn.vn",
        isOperating: true,
        isInternational: false,
      };

      const form = mapApiToFormPartner(apiComp);
      expect(form.loginCode).toBe("DT009");
      expect(form.name).toBe("");
    });
  });

  // ---------------------------------------------------------------------------
  // 3. getEnterpriseNumber & getInternationalNumber
  // ---------------------------------------------------------------------------
  describe("Bộ lọc tham số URL API (Filter Numbers)", () => {
    test("3.1 getEnterpriseNumber phân giải đúng mã số lọc", () => {
      expect(getEnterpriseNumber("company")).toBe(1);
      expect(getEnterpriseNumber("1")).toBe(1);
      expect(getEnterpriseNumber(1)).toBe(1);

      expect(getEnterpriseNumber("individual")).toBe(2);
      expect(getEnterpriseNumber("2")).toBe(2);
      expect(getEnterpriseNumber(2)).toBe(2);

      expect(getEnterpriseNumber("all")).toBe(0);
      expect(getEnterpriseNumber("0")).toBe(0);
      expect(getEnterpriseNumber()).toBe(0);
      expect(getEnterpriseNumber(undefined)).toBe(0);
    });

    test("3.2 getInternationalNumber phân giải đúng mã số lọc quốc tế", () => {
      expect(getInternationalNumber("intl")).toBe(1);
      expect(getInternationalNumber("1")).toBe(1);
      expect(getInternationalNumber(1)).toBe(1);

      expect(getInternationalNumber("vn")).toBe(2);
      expect(getInternationalNumber("2")).toBe(2);
      expect(getInternationalNumber(2)).toBe(2);

      expect(getInternationalNumber("all")).toBe(0);
      expect(getInternationalNumber("0")).toBe(0);
      expect(getInternationalNumber()).toBe(0);
      expect(getInternationalNumber(undefined)).toBe(0);
    });
  });
});

