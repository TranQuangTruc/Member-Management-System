import { handleApiError, withSignal } from "./apiHelper";
import {
  ApiError,
  CertificateService,
  FieldService,
  IndustryService,
  MarketService,
  OpenAPI,
  OrganizationService,
  TargetCustomerService,
} from "./generated";
import { request as __request } from "./generated/core/request";

export interface CategoryItem {
  id?: string;
  code: string;
  name: string;
  description?: string | null;
}

export interface FieldGroupItem {
  id?: number;
  name: string;
  description?: string | null;
  fieldCode?: string;
}

export interface FieldItem extends CategoryItem {
  industryCode: string;
  industryIds?: string[];
  groups?: FieldGroupItem[];
}

export const getIndustries = async (
  searchText?: string,
  signal?: AbortSignal,
): Promise<CategoryItem[]> => {
  // Lấy danh sách ngành nghề từ API qua IndustryService
  try {
    const promise = IndustryService.getApiIndustry(searchText);
    return await withSignal(promise, signal);
  } catch (error) {
    return handleApiError(error, "Lấy danh sách ngành thất bại");
  }
};

export const createIndustry = async (data: {
  code: string;
  name: string;
  description?: string;
}): Promise<CategoryItem> => {
  // Tạo mới ngành nghề qua IndustryService
  try {
    return await IndustryService.postApiIndustry(data as any);
  } catch (error) {
    return handleApiError(error, "Tạo ngành nghề thất bại");
  }
};

export const updateIndustry = async (
  code: string,
  data: { name: string; description?: string },
): Promise<CategoryItem> => {
  // Cập nhật ngành nghề theo mã qua IndustryService
  try {
    return await IndustryService.putApiIndustry(code, data as any);
  } catch (error) {
    return handleApiError(error, "Cập nhật ngành nghề thất bại");
  }
};

export const deleteIndustry = async (code: string): Promise<boolean> => {
  // Xóa ngành nghề theo mã qua IndustryService và báo rõ lỗi ràng buộc khóa ngoại nếu có
  try {
    await IndustryService.deleteApiIndustry(code);
    return true;
  } catch (error) {
    if (error instanceof ApiError) {
      const bodyText =
        typeof error.body === "string"
          ? error.body
          : JSON.stringify(error.body ?? "");
      if (
        bodyText.includes("FK_Fields_Industries_IndustryCode") ||
        bodyText.includes("23503")
      ) {
        throw new Error(
          "Không thể xóa ngành nghề đang chứa các lĩnh vực trực thuộc.",
        );
      }
    }
    return handleApiError(error, "Xóa ngành nghề thất bại");
  }
};

export const getFields = async (params?: {
  industryCode?: string;
  searchText?: string;
  signal?: AbortSignal;
}): Promise<FieldItem[]> => {
  // Lấy danh sách lĩnh vực hoạt động từ API qua FieldService
  try {
    const promise = FieldService.getApiField(
      params?.industryCode,
      params?.searchText,
    );
    return await withSignal(promise, params?.signal);
  } catch (error) {
    return handleApiError(error, "Lấy danh sách lĩnh vực thất bại");
  }
};

export const getFieldByCode = async (
  code: string,
  signal?: AbortSignal,
): Promise<FieldItem> => {
  // Lấy chi tiết lĩnh vực kèm danh sách nhóm con theo mã qua FieldService
  try {
    const promise = FieldService.getApiField1(code);
    return await withSignal(promise, signal);
  } catch (error) {
    return handleApiError(error, "Lấy chi tiết lĩnh vực thất bại");
  }
};

export const createField = async (data: {
  code: string;
  name: string;
  description?: string;
  industryCode: string;
  groups?: FieldGroupItem[];
}): Promise<FieldItem> => {
  // Tạo mới lĩnh vực hoạt động qua FieldService
  try {
    return await FieldService.postApiField(data as any);
  } catch (error) {
    return handleApiError(error, "Tạo lĩnh vực thất bại");
  }
};

export const updateField = async (
  code: string,
  data: {
    name: string;
    description?: string;
    industryCode?: string;
    groups?: FieldGroupItem[];
  },
): Promise<FieldItem> => {
  // Cập nhật lĩnh vực hoạt động theo mã qua FieldService
  try {
    return await FieldService.putApiField(code, data as any);
  } catch (error) {
    return handleApiError(error, "Cập nhật lĩnh vực thất bại");
  }
};

export const deleteField = async (code: string): Promise<boolean> => {
  // Xóa lĩnh vực hoạt động theo mã qua FieldService
  try {
    await FieldService.deleteApiField(code);
    return true;
  } catch (error) {
    return handleApiError(error, "Xóa lĩnh vực thất bại");
  }
};

export const getMarkets = async (
  searchText?: string,
  signal?: AbortSignal,
): Promise<CategoryItem[]> => {
  // Lấy danh sách thị trường từ API qua MarketService
  try {
    const promise = MarketService.getApiMarket(searchText);
    return await withSignal(promise, signal);
  } catch (error) {
    return handleApiError(error, "Lấy danh sách thị trường thất bại");
  }
};

export const createMarket = async (data: {
  code: string;
  name: string;
  description?: string;
}): Promise<CategoryItem> => {
  // Tạo mới thị trường qua MarketService
  try {
    return await MarketService.postApiMarket(data as any);
  } catch (error) {
    return handleApiError(error, "Tạo thị trường thất bại");
  }
};

export const updateMarket = async (
  code: string,
  data: { name: string; description?: string },
): Promise<CategoryItem> => {
  // Cập nhật thị trường theo mã qua MarketService
  try {
    return await MarketService.putApiMarket(code, data as any);
  } catch (error) {
    return handleApiError(error, "Cập nhật thị trường thất bại");
  }
};

export const deleteMarket = async (code: string): Promise<boolean> => {
  // Xóa thị trường theo mã qua MarketService
  try {
    await MarketService.deleteApiMarket(code);
    return true;
  } catch (error) {
    return handleApiError(error, "Xóa thị trường thất bại");
  }
};

export const getTargetCustomers = async (
  searchText?: string,
  signal?: AbortSignal,
): Promise<CategoryItem[]> => {
  // Lấy danh sách khách hàng mục tiêu từ API qua TargetCustomerService
  try {
    const promise = TargetCustomerService.getApiTargetCustomer(searchText);
    return await withSignal(promise, signal);
  } catch (error) {
    return handleApiError(error, "Lấy danh sách khách hàng mục tiêu thất bại");
  }
};

export const createTargetCustomer = async (data: {
  code: string;
  name: string;
  description?: string;
}): Promise<CategoryItem> => {
  // Tạo mới khách hàng mục tiêu qua TargetCustomerService
  try {
    return await TargetCustomerService.postApiTargetCustomer(data as any);
  } catch (error) {
    return handleApiError(error, "Tạo khách hàng mục tiêu thất bại");
  }
};

export const updateTargetCustomer = async (
  code: string,
  data: { name: string; description?: string },
): Promise<CategoryItem> => {
  // Cập nhật khách hàng mục tiêu theo mã qua TargetCustomerService
  try {
    return await TargetCustomerService.putApiTargetCustomer(code, data as any);
  } catch (error) {
    return handleApiError(error, "Cập nhật khách hàng mục tiêu thất bại");
  }
};

export const deleteTargetCustomer = async (code: string): Promise<boolean> => {
  // Xóa khách hàng mục tiêu theo mã qua TargetCustomerService
  try {
    await TargetCustomerService.deleteApiTargetCustomer(code);
    return true;
  } catch (error) {
    return handleApiError(error, "Xóa khách hàng mục tiêu thất bại");
  }
};

export const getCertificates = async (
  searchText?: string,
  signal?: AbortSignal,
): Promise<CategoryItem[]> => {
  // Lấy danh sách chứng chỉ từ API qua CertificateService
  try {
    const promise = CertificateService.getApiCertificate(searchText);
    return await withSignal(promise, signal);
  } catch (error) {
    return handleApiError(error, "Lấy danh sách chứng chỉ thất bại");
  }
};

export const createCertificate = async (data: {
  code: string;
  name: string;
  description?: string;
}): Promise<CategoryItem> => {
  // Tạo mới chứng chỉ qua CertificateService
  try {
    return await CertificateService.postApiCertificate(data as any);
  } catch (error) {
    return handleApiError(error, "Tạo chứng chỉ thất bại");
  }
};

export const updateCertificate = async (
  code: string,
  data: { name: string; description?: string },
): Promise<CategoryItem> => {
  // Cập nhật chứng chỉ theo mã qua CertificateService
  try {
    return await CertificateService.putApiCertificate(code, data as any);
  } catch (error) {
    return handleApiError(error, "Cập nhật chứng chỉ thất bại");
  }
};

export const deleteCertificate = async (code: string): Promise<boolean> => {
  // Xóa chứng chỉ theo mã qua CertificateService
  try {
    await CertificateService.deleteApiCertificate(code);
    return true;
  } catch (error) {
    return handleApiError(error, "Xóa chứng chỉ thất bại");
  }
};

export const getOrganizations = async (
  searchText?: string,
  signal?: AbortSignal,
): Promise<CategoryItem[]> => {
  // Lấy danh sách tổ chức liên kết từ API qua OrganizationService
  try {
    const promise = OrganizationService.getApiOrganization(searchText);
    return await withSignal(promise, signal);
  } catch (error) {
    return handleApiError(error, "Lấy danh sách tổ chức thất bại");
  }
};

export const createOrganization = async (data: {
  code: string;
  name: string;
  description?: string;
}): Promise<CategoryItem> => {
  // Tạo mới tổ chức liên kết qua OrganizationService
  try {
    return await OrganizationService.postApiOrganization(data as any);
  } catch (error) {
    return handleApiError(error, "Tạo tổ chức thất bại");
  }
};

export const updateOrganization = async (
  code: string,
  data: { name: string; description?: string },
): Promise<CategoryItem> => {
  // Cập nhật tổ chức liên kết theo mã qua OrganizationService
  try {
    return await OrganizationService.putApiOrganization(code, data as any);
  } catch (error) {
    return handleApiError(error, "Cập nhật tổ chức thất bại");
  }
};

export const deleteOrganization = async (code: string): Promise<boolean> => {
  // Xóa tổ chức liên kết theo mã qua OrganizationService
  try {
    await OrganizationService.deleteApiOrganization(code);
    return true;
  } catch (error) {
    return handleApiError(error, "Xóa tổ chức thất bại");
  }
};

export const getBusinessCategories = async (
  searchText?: string,
  signal?: AbortSignal,
): Promise<CategoryItem[]> => {
  // Lấy danh sách phân loại doanh nghiệp từ API
  try {
    const promise = __request<CategoryItem[]>(OpenAPI, {
      method: "GET",
      url: "/api/BusinessCategory",
      query: { searchText },
    });
    return await withSignal(promise, signal);
  } catch (error) {
    return handleApiError(error, "Lấy danh sách doanh nghiệp thất bại");
  }
};

export const createBusinessCategory = async (data: {
  code: string;
  name: string;
  description?: string;
}): Promise<CategoryItem> => {
  // Tạo mới phân loại doanh nghiệp qua API
  try {
    return await __request<CategoryItem>(OpenAPI, {
      method: "POST",
      url: "/api/BusinessCategory",
      body: data,
      mediaType: "application/json",
    });
  } catch (error) {
    return handleApiError(error, "Tạo doanh nghiệp thất bại");
  }
};

export const updateBusinessCategory = async (
  code: string,
  data: { name: string; description?: string },
): Promise<CategoryItem> => {
  // Cập nhật phân loại doanh nghiệp theo mã qua API
  try {
    return await __request<CategoryItem>(OpenAPI, {
      method: "PUT",
      url: "/api/BusinessCategory/{code}",
      path: { code },
      body: data,
      mediaType: "application/json",
    });
  } catch (error) {
    return handleApiError(error, "Cập nhật doanh nghiệp thất bại");
  }
};

export const deleteBusinessCategory = async (
  code: string,
): Promise<boolean> => {
  // Xóa phân loại doanh nghiệp theo mã qua API
  try {
    await __request(OpenAPI, {
      method: "DELETE",
      url: "/api/BusinessCategory/{code}",
      path: { code },
    });
    return true;
  } catch (error) {
    return handleApiError(error, "Xóa doanh nghiệp thất bại");
  }
};