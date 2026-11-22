import {
  initialCertificates,
  initialClubs,
  initialFields,
  initialIndustries,
  initialMarkets,
  initialOrganizations,
  initialTargetCustomers,
  type CategoryBackendDto,
  type ClubBackendDto,
  type FieldBackendDto,
} from "../mocks/data/category.mock";
import {
  initialNotifications,
  type NotificationBackendDto,
} from "../mocks/data/notification.mock";
import {
  initialDocuments,
  type DocumentBackendDto,
} from "../mocks/data/document.mock";
import { mockConfig, shouldPassthrough } from "../mocks/mockConfig";

describe("MSW Phase 4 - Master Data Categories, Clubs, Notifications & Documents", () => {
  describe("Mock Configuration & Feature Switches", () => {
    test("Phase 4 flags are enabled by default in mockConfig", () => {
      expect(mockConfig.category).toBe(true);
      expect(mockConfig.club).toBe(true);
      expect(mockConfig.notification).toBe(true);
      expect(mockConfig.document).toBe(true);
    });

    test("shouldPassthrough returns false in test environment", () => {
      expect(shouldPassthrough("category")).toBe(false);
      expect(shouldPassthrough("club")).toBe(false);
      expect(shouldPassthrough("notification")).toBe(false);
      expect(shouldPassthrough("document")).toBe(false);
    });
  });

  describe("Categories & Master Data Rules", () => {
    test("initialCertificates has valid code and name format", () => {
      expect(initialCertificates.length).toBeGreaterThanOrEqual(4);
      initialCertificates.forEach((c) => {
        expect(c.code).toBeTruthy();
        expect(c.name).toBeTruthy();
      });
    });

    test("initialOrganizations has valid partners and associations", () => {
      expect(initialOrganizations.length).toBeGreaterThanOrEqual(4);
      expect(initialOrganizations.some((o) => o.code === "VINASA")).toBe(true);
    });

    test("initialIndustries and initialFields have correct foreign key relations", () => {
      expect(initialIndustries.length).toBeGreaterThanOrEqual(2);
      expect(initialFields.length).toBeGreaterThanOrEqual(3);

      const industryCodes = new Set(initialIndustries.map((i) => i.code));
      initialFields.forEach((f) => {
        expect(industryCodes.has(f.industryCode)).toBe(true);
      });
    });

    test("validates unique code when adding new category items", () => {
      const list: CategoryBackendDto[] = [...initialMarkets];
      const duplicateCode = "TT_VN";
      expect(list.some((m) => m.code === duplicateCode)).toBe(true);

      const newCode = "TT_KR";
      const isAvailable = !list.some((m) => m.code === newCode);
      expect(isAvailable).toBe(true);
      if (isAvailable) {
        list.push({
          code: newCode,
          name: "Thị trường Hàn Quốc",
          description: "Thị trường công nghệ cao Đông Á",
        });
      }
      expect(list.some((m) => m.code === newCode)).toBe(true);
    });

    test("initialClubs contains active clubs with contact details", () => {
      expect(initialClubs.length).toBeGreaterThanOrEqual(3);
      initialClubs.forEach((club) => {
        expect(club.code).toBeTruthy();
        expect(club.nameVi).toBeTruthy();
        expect(club.isActive).toBe(true);
      });
    });
  });

  describe("Notification System & Background Service Rules", () => {
    test("initialNotifications has realistic status and channel types", () => {
      expect(initialNotifications.length).toBeGreaterThanOrEqual(3);
      initialNotifications.forEach((n) => {
        expect(n.id).toBeGreaterThan(0);
        expect(n.title).toBeTruthy();
        expect(n.content).toBeTruthy();
        expect(["email", "sms", "app"]).toContain(n.channel);
        expect(["Sent", "Pending", "Failed"]).toContain(n.status);
      });
    });

    test("creates new notification with auto-increment id and pending status", () => {
      const list: NotificationBackendDto[] = [...initialNotifications];
      const nextId = Math.max(...list.map((n) => n.id)) + 1;

      const newNotification: NotificationBackendDto = {
        id: nextId,
        title: "Thông báo test MSW Phase 4",
        content: "Nội dung kiểm thử tự động",
        channel: "email",
        status: "Pending",
        recipientIds: ["BCH01"],
        createdDate: new Date().toISOString(),
        sendAt: new Date().toISOString(),
      };
      list.unshift(newNotification);

      expect(list[0].id).toBe(nextId);
      expect(list[0].status).toBe("Pending");
    });
  });

  describe("Document Management Rules", () => {
    test("initialDocuments has system files with valid extensions", () => {
      expect(initialDocuments.length).toBeGreaterThanOrEqual(4);
      initialDocuments.forEach((doc) => {
        expect(doc.fileName).toBeTruthy();
        expect(doc.filePath.startsWith("/app/Documents/")).toBe(true);
        expect([".pdf", ".docx", ".xlsx"]).toContain(doc.fileExtension);
      });
    });

    test("adds new document and prevents filename duplicates by updating existing", () => {
      const docs: DocumentBackendDto[] = [...initialDocuments];
      const targetName = "QuyCheThuChiHoiPhi_HCA.pdf";

      const existingIndex = docs.findIndex((d) => d.fileName === targetName);
      expect(existingIndex).not.toBe(-1);

      docs[existingIndex] = {
        ...docs[existingIndex],
        uploadDate: new Date().toISOString(),
        sizeBytes: 999999,
      };

      expect(docs[existingIndex].sizeBytes).toBe(999999);
    });
  });
});

