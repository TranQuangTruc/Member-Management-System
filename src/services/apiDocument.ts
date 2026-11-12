export type DocumentResponse = {
  fileName: string;
  fileUpload: null;
  fileExtension: string;
};

export type CreateDocumentPayload = {
  fileName: string;
  fileUpload: File;
  fileExtension: string;
};

export interface GetListDocumentProps {
  signal?: AbortSignal;
}

export const getListDocument = async (
  { signal }: GetListDocumentProps = {},
): Promise<DocumentResponse[]> => {
  const res = await fetch("/api/Document", {
    method: "GET",
    signal,
  });

  if (!res.ok) {
    throw new Error(`Lấy danh sách tài liệu thất bại (${res.status}).`);
  }

  const data: DocumentResponse[] = await res.json();
  return data;
};

export const addDocument = async (
  document: CreateDocumentPayload,
): Promise<string> => {
  const formData = new FormData();

  formData.append("FileName", document.fileName);
  formData.append("FileUpload", document.fileUpload);
  formData.append("FileExtension", document.fileExtension);

  const res = await fetch("/api/Document", {
    method: "POST",
    body: formData,
  });

  if (!res.ok) {
    throw new Error(`Thêm tài liệu thất bại (${res.status}).`);
  }

  return res.text();
};

export const deleteDocument = async (
  fileName: string,
): Promise<string> => {
  const query = new URLSearchParams({ fileName });

  const res = await fetch(`/api/Document?${query}`, {
    method: "DELETE",
  });

  if (!res.ok) {
    throw new Error(`Xóa tài liệu thất bại (${res.status}).`);
  }

  return res.text();
};

export const downloadDocument = async (
  fileName: string,
): Promise<Blob> => {
  const query = new URLSearchParams({ fileName });

  const res = await fetch(`/api/Document/download?${query}`, {
    method: "GET",
  });

  if (!res.ok) {
    throw new Error(`Tải tài liệu thất bại (${res.status}).`);
  }

  return res.blob();
};
