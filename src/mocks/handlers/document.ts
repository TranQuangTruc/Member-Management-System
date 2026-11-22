import { http, HttpResponse, passthrough } from "msw";
import { shouldPassthrough } from "../mockConfig";
import {
  initialDocuments,
  type DocumentBackendDto,
} from "../data/document.mock";

let documents: DocumentBackendDto[] = [...initialDocuments];

// Khởi tạo và thiết lập các bộ bắt HTTP request cho Quản lý Tài liệu hệ thống
export const documentHandlers = [
  // Lấy danh sách tài liệu hệ thống hỗ trợ cả định dạng đối tượng và mảng tên file
  http.get("/api/Document", () => {
    if (shouldPassthrough("document")) return passthrough();
    return HttpResponse.json(
      documents.map((d) => ({
        fileName: d.fileName,
        filePath: d.filePath,
        fileUpload: null,
        fileExtension: d.fileExtension,
      }))
    );
  }),

  // Tải lên tệp tin tài liệu hệ thống qua multipart form-data
  http.post("/api/Document", async ({ request }) => {
    if (shouldPassthrough("document")) return passthrough();
    const formData = await request.formData();
    const file = formData.get("file") || formData.get("FileUpload");
    let fileName = String(formData.get("FileName") || "");

    if (file instanceof File) {
      fileName = fileName || file.name;
    }
    if (!fileName) {
      fileName = `Document_${Date.now()}.pdf`;
    }

    const dotIndex = fileName.lastIndexOf(".");
    const ext = dotIndex !== -1 ? fileName.slice(dotIndex) : ".pdf";
    const filePath = `/app/Documents/${fileName}`;

    const newDoc: DocumentBackendDto = {
      fileName,
      filePath,
      fileExtension: ext,
      uploadDate: new Date().toISOString(),
      sizeBytes: file instanceof File ? file.size : 1024,
    };

    const existingIndex = documents.findIndex((d) => d.fileName.toLowerCase() === fileName.toLowerCase());
    if (existingIndex !== -1) {
      documents[existingIndex] = newDoc;
    } else {
      documents.unshift(newDoc);
    }

    return HttpResponse.json({ fileName, filePath }, { status: 200 });
  }),

  // Tải về tệp tin tài liệu hệ thống theo tham số tên file
  http.get("/api/Document/download", ({ request }) => {
    if (shouldPassthrough("document")) return passthrough();
    const url = new URL(request.url);
    const fileName = url.searchParams.get("fileName");
    if (!fileName) {
      return new HttpResponse("Missing fileName", { status: 400 });
    }
    const doc = documents.find((d) => d.fileName.toLowerCase() === fileName.toLowerCase());
    if (!doc) {
      return new HttpResponse(null, { status: 404, statusText: "Not Found" });
    }
    return new HttpResponse(`Mock binary content of ${fileName}`, {
      headers: {
        "Content-Type": "application/octet-stream",
        "Content-Disposition": `attachment; filename="${fileName}"`,
      },
    });
  }),

  // Xóa tệp tin tài liệu hệ thống theo tên file
  http.delete("/api/Document", ({ request }) => {
    if (shouldPassthrough("document")) return passthrough();
    const url = new URL(request.url);
    const fileName = url.searchParams.get("fileName");
    if (!fileName) {
      return new HttpResponse("Missing fileName", { status: 400 });
    }
    const index = documents.findIndex((d) => d.fileName.toLowerCase() === fileName.toLowerCase());
    if (index === -1) {
      return new HttpResponse(null, { status: 404, statusText: "Not Found" });
    }
    documents.splice(index, 1);
    return new HttpResponse("true", { headers: { "Content-Type": "text/plain" } });
  }),
];

