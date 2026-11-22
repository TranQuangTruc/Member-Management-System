export interface CategoryItem {
  id?: string;
  code: string;
  name: string;
  description?: string | null;
}

export interface FieldItem extends CategoryItem {
  industryCode: string;
  industryIds?: string[];
  groups?: Array<{ id: string; name: string; description: string }>;
}

// Lấy danh sách ngành nghề từ API
export const getIndustries = async (
  searchText?: string,
  signal?: AbortSignal,
): Promise<CategoryItem[]> => {
  const query = searchText
    ? `?searchText=${encodeURIComponent(searchText)}`
    : "";
  const res = await fetch(`/api/Industry${query}`, { signal });
  if (!res.ok) throw new Error("Lấy danh sách ngành thất bại");
  return res.json();
};

// Tạo mới ngành nghề
export const createIndustry = async (data: {
  code: string;
  name: string;
  description?: string;
}): Promise<CategoryItem> => {
  const res = await fetch("/api/Industry", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Tạo ngành nghề thất bại");
  return res.json();
};

// Cập nhật ngành nghề theo mã
export const updateIndustry = async (
  code: string,
  data: { name: string; description?: string },
): Promise<CategoryItem> => {
  const res = await fetch(`/api/Industry/${encodeURIComponent(code)}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Cập nhật ngành nghề thất bại");
  return res.json();
};

// Xóa ngành nghề theo mã
export const deleteIndustry = async (code: string): Promise<boolean> => {
  const res = await fetch(`/api/Industry/${encodeURIComponent(code)}`, {
    method: "DELETE",
  });
  if (!res.ok) throw new Error("Xóa ngành nghề thất bại");
  return true;
};

// Lấy danh sách lĩnh vực hoạt động từ API
export const getFields = async (params?: {
  industryCode?: string;
  searchText?: string;
  signal?: AbortSignal;
}): Promise<FieldItem[]> => {
  const query = new URLSearchParams();
  if (params?.industryCode) query.set("industryCode", params.industryCode);
  if (params?.searchText) query.set("searchText", params.searchText);
  const qStr = query.toString() ? `?${query.toString()}` : "";
  const res = await fetch(`/api/Field${qStr}`, { signal: params?.signal });
  if (!res.ok) throw new Error("Lấy danh sách lĩnh vực thất bại");
  return res.json();
};

// Tạo mới lĩnh vực hoạt động
export const createField = async (data: {
  code: string;
  name: string;
  description?: string;
  industryCode: string;
}): Promise<FieldItem> => {
  const res = await fetch("/api/Field", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Tạo lĩnh vực thất bại");
  return res.json();
};

// Cập nhật lĩnh vực hoạt động theo mã
export const updateField = async (
  code: string,
  data: { name: string; description?: string; industryCode?: string },
): Promise<FieldItem> => {
  const res = await fetch(`/api/Field/${encodeURIComponent(code)}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Cập nhật lĩnh vực thất bại");
  return res.json();
};

// Xóa lĩnh vực hoạt động theo mã
export const deleteField = async (code: string): Promise<boolean> => {
  const res = await fetch(`/api/Field/${encodeURIComponent(code)}`, {
    method: "DELETE",
  });
  if (!res.ok) throw new Error("Xóa lĩnh vực thất bại");
  return true;
};

// Lấy danh sách thị trường từ API
export const getMarkets = async (
  searchText?: string,
  signal?: AbortSignal,
): Promise<CategoryItem[]> => {
  const query = searchText
    ? `?searchText=${encodeURIComponent(searchText)}`
    : "";
  const res = await fetch(`/api/Market${query}`, { signal });
  if (!res.ok) throw new Error("Lấy danh sách thị trường thất bại");
  return res.json();
};

// Tạo mới thị trường
export const createMarket = async (data: {
  code: string;
  name: string;
  description?: string;
}): Promise<CategoryItem> => {
  const res = await fetch("/api/Market", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Tạo thị trường thất bại");
  return res.json();
};

// Cập nhật thị trường theo mã
export const updateMarket = async (
  code: string,
  data: { name: string; description?: string },
): Promise<CategoryItem> => {
  const res = await fetch(`/api/Market/${encodeURIComponent(code)}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Cập nhật thị trường thất bại");
  return res.json();
};

// Xóa thị trường theo mã
export const deleteMarket = async (code: string): Promise<boolean> => {
  const res = await fetch(`/api/Market/${encodeURIComponent(code)}`, {
    method: "DELETE",
  });
  if (!res.ok) throw new Error("Xóa thị trường thất bại");
  return true;
};

// Lấy danh sách khách hàng mục tiêu từ API
export const getTargetCustomers = async (
  searchText?: string,
  signal?: AbortSignal,
): Promise<CategoryItem[]> => {
  const query = searchText
    ? `?searchText=${encodeURIComponent(searchText)}`
    : "";
  const res = await fetch(`/api/TargetCustomer${query}`, { signal });
  if (!res.ok) throw new Error("Lấy danh sách khách hàng mục tiêu thất bại");
  return res.json();
};

// Tạo mới khách hàng mục tiêu
export const createTargetCustomer = async (data: {
  code: string;
  name: string;
  description?: string;
}): Promise<CategoryItem> => {
  const res = await fetch("/api/TargetCustomer", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Tạo khách hàng mục tiêu thất bại");
  return res.json();
};

// Cập nhật khách hàng mục tiêu theo mã
export const updateTargetCustomer = async (
  code: string,
  data: { name: string; description?: string },
): Promise<CategoryItem> => {
  const res = await fetch(`/api/TargetCustomer/${encodeURIComponent(code)}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Cập nhật khách hàng mục tiêu thất bại");
  return res.json();
};

// Xóa khách hàng mục tiêu theo mã
export const deleteTargetCustomer = async (code: string): Promise<boolean> => {
  const res = await fetch(`/api/TargetCustomer/${encodeURIComponent(code)}`, {
    method: "DELETE",
  });
  if (!res.ok) throw new Error("Xóa khách hàng mục tiêu thất bại");
  return true;
};

// Lấy danh sách chứng chỉ từ API
export const getCertificates = async (
  searchText?: string,
  signal?: AbortSignal,
): Promise<CategoryItem[]> => {
  const query = searchText
    ? `?searchText=${encodeURIComponent(searchText)}`
    : "";
  const res = await fetch(`/api/Certificate${query}`, { signal });
  if (!res.ok) throw new Error("Lấy danh sách chứng chỉ thất bại");
  return res.json();
};

// Tạo mới chứng chỉ
export const createCertificate = async (data: {
  code: string;
  name: string;
  description?: string;
}): Promise<CategoryItem> => {
  const res = await fetch("/api/Certificate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Tạo chứng chỉ thất bại");
  return res.json();
};

// Cập nhật chứng chỉ theo mã
export const updateCertificate = async (
  code: string,
  data: { name: string; description?: string },
): Promise<CategoryItem> => {
  const res = await fetch(`/api/Certificate/${encodeURIComponent(code)}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Cập nhật chứng chỉ thất bại");
  return res.json();
};

// Xóa chứng chỉ theo mã
export const deleteCertificate = async (code: string): Promise<boolean> => {
  const res = await fetch(`/api/Certificate/${encodeURIComponent(code)}`, {
    method: "DELETE",
  });
  if (!res.ok) throw new Error("Xóa chứng chỉ thất bại");
  return true;
};

// Lấy danh sách tổ chức liên kết từ API
export const getOrganizations = async (
  searchText?: string,
  signal?: AbortSignal,
): Promise<CategoryItem[]> => {
  const query = searchText
    ? `?searchText=${encodeURIComponent(searchText)}`
    : "";
  const res = await fetch(`/api/Organization${query}`, { signal });
  if (!res.ok) throw new Error("Lấy danh sách tổ chức thất bại");
  return res.json();
};

// Tạo mới tổ chức liên kết
export const createOrganization = async (data: {
  code: string;
  name: string;
  description?: string;
}): Promise<CategoryItem> => {
  const res = await fetch("/api/Organization", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Tạo tổ chức thất bại");
  return res.json();
};

// Cập nhật tổ chức liên kết theo mã
export const updateOrganization = async (
  code: string,
  data: { name: string; description?: string },
): Promise<CategoryItem> => {
  const res = await fetch(`/api/Organization/${encodeURIComponent(code)}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Cập nhật tổ chức thất bại");
  return res.json();
};

// Xóa tổ chức liên kết theo mã
export const deleteOrganization = async (code: string): Promise<boolean> => {
  const res = await fetch(`/api/Organization/${encodeURIComponent(code)}`, {
    method: "DELETE",
  });
  if (!res.ok) throw new Error("Xóa tổ chức thất bại");
  return true;
};

// Lấy danh sách phân loại doanh nghiệp từ API
export const getBusinessCategories = async (
  searchText?: string,
  signal?: AbortSignal,
): Promise<CategoryItem[]> => {
  const query = searchText
    ? `?searchText=${encodeURIComponent(searchText)}`
    : "";
  const res = await fetch(`/api/BusinessCategory${query}`, { signal });
  if (!res.ok) throw new Error("Lấy danh sách phân loại doanh nghiệp thất bại");
  return res.json();
};
