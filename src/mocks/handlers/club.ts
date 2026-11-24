import { http, HttpResponse, passthrough } from "msw";
import { shouldPassthrough } from "../mockConfig";
import {
  initialMockClubs,
  initialMockBoards,
  initialMockCustomers,
} from "../data/club.mock";
import type {
  BoardRecord,
  BoardValues,
  ClubCustomer,
  ClubCustomerValues,
  ClubRecord,
  CustomerKind,
  PartnerKind,
} from "../../types/typesClub";

let clubs: ClubRecord[] = [...initialMockClubs];
let boards: BoardRecord[] = [...initialMockBoards];
let customers: ClubCustomer[] = [...initialMockCustomers];
let sequence = 500;

const countClubMembers = (club: ClubRecord): number => {
  // Tính tổng số lượng thành viên (ban điều hành + khách hàng) của câu lạc bộ
  const targetId = (club.id || "").toLowerCase();
  const targetCode = (club.code || "").toLowerCase();
  const cCount = customers.filter(
    (c) =>
      (c.clubId && c.clubId.toLowerCase() === targetId) ||
      (c.clubId && c.clubId.toLowerCase() === targetCode),
  ).length;
  const bCount = boards.filter(
    (b) =>
      (b.clubId && b.clubId.toLowerCase() === targetId) ||
      (b.clubId && b.clubId.toLowerCase() === targetCode),
  ).length;
  const total = cCount + bCount;
  return total > 0 ? total : (club.memberCount ?? 0);
};

export const getMockClubs = (): ClubRecord[] => {
  // Lấy danh sách câu lạc bộ hiện tại trong mock kèm số lượng thành viên
  return clubs.map((club) => ({
    ...club,
    memberCount: countClubMembers(club),
  }));
};

export const getMockBoards = (): BoardRecord[] => {
  // Lấy danh sách ban điều hành hiện tại trong mock
  return [...boards];
};

export const getMockCustomers = (): ClubCustomer[] => {
  // Lấy danh sách khách hàng câu lạc bộ hiện tại trong mock
  return [...customers];
};

export const findMockClub = (clubId?: string): ClubRecord | undefined => {
  // Tìm câu lạc bộ theo id hoặc mã kèm số lượng thành viên
  if (!clubId) return undefined;
  const target = clubId.trim().toLowerCase();
  const found = clubs.find(
    (c) =>
      c.id?.toLowerCase() === target ||
      c.code?.toLowerCase() === target ||
      c.code?.toLowerCase().replace(/^clb0*/, "") ===
        target.replace(/^clb0*/, ""),
  );
  if (!found) return undefined;
  return {
    ...found,
    memberCount: countClubMembers(found),
  };
};

export const findMockBoards = (clubId: string): BoardRecord[] => {
  // Lấy danh sách ban điều hành thuộc câu lạc bộ
  const club = findMockClub(clubId);
  return boards.filter(
    (b) =>
      b.clubId === clubId ||
      (club && (b.clubId === club.id || b.clubId === club.code)),
  );
};

export const findMockBoardById = (
  clubId: string,
  id: string,
): BoardRecord | undefined => {
  // Tìm chi tiết một thành viên ban điều hành
  const club = findMockClub(clubId);
  return boards.find(
    (b) =>
      (b.clubId === clubId ||
        (club && (b.clubId === club.id || b.clubId === club.code))) &&
      b.id === id,
  );
};

export const addMockBoard = (
  clubId: string,
  values: BoardValues,
): BoardRecord => {
  // Thêm thành viên ban điều hành mới vào câu lạc bộ
  const club = findMockClub(clubId);
  const targetClubId = club?.code || clubId;
  const newId = `BDH-${targetClubId}-${sequence++}`;
  const record: BoardRecord = {
    ...values,
    id: newId,
    clubId: targetClubId,
  };
  boards.unshift(record);
  return record;
};

export const updateMockBoard = (
  clubId: string,
  id: string,
  values: Partial<BoardValues>,
): BoardRecord | null => {
  // Cập nhật thông tin thành viên ban điều hành
  const index = boards.findIndex((b) => b.id === id);
  if (index === -1) return null;
  boards[index] = { ...boards[index], ...values };
  return boards[index];
};

export const deleteMockBoard = (id: string): boolean => {
  // Xóa thành viên ban điều hành khỏi câu lạc bộ
  const index = boards.findIndex((b) => b.id === id);
  if (index === -1) return false;
  boards.splice(index, 1);
  return true;
};

export const findMockCustomers = (
  clubId: string,
  kind?: CustomerKind,
): ClubCustomer[] => {
  // Lấy danh sách khách hàng trong câu lạc bộ theo phân loại
  const club = findMockClub(clubId);
  return customers.filter((c) => {
    const matchesClub =
      c.clubId === clubId ||
      (club && (c.clubId === club.id || c.clubId === club.code));
    return kind ? matchesClub && c.kind === kind : matchesClub;
  });
};

export const findMockCustomerById = (
  clubId: string,
  kind: CustomerKind,
  id: string,
): ClubCustomer | undefined => {
  // Tìm chi tiết khách hàng trong câu lạc bộ
  const club = findMockClub(clubId);
  return customers.find(
    (c) =>
      (c.clubId === clubId ||
        (club && (c.clubId === club.id || c.clubId === club.code))) &&
      c.kind === kind &&
      c.id === id,
  );
};

export const addMockCustomer = (
  clubId: string,
  kind: CustomerKind,
  partnerType: PartnerKind,
  values: ClubCustomerValues,
): ClubCustomer => {
  // Thêm khách hàng mới vào câu lạc bộ
  const club = findMockClub(clubId);
  const targetClubId = club?.code || clubId;
  const newId = `${targetClubId}-${kind}-${sequence++}`;
  const record: ClubCustomer = {
    ...values,
    id: newId,
    clubId: targetClubId,
    kind,
    partnerType,
  };
  customers.unshift(record);
  return record;
};

export const updateMockCustomer = (
  id: string,
  values: Partial<ClubCustomerValues>,
): ClubCustomer | null => {
  // Cập nhật thông tin khách hàng trong câu lạc bộ
  const index = customers.findIndex((c) => c.id === id);
  if (index === -1) return null;
  customers[index] = { ...customers[index], ...values };
  return customers[index];
};

export const deleteMockCustomer = (id: string): boolean => {
  // Xóa khách hàng khỏi câu lạc bộ
  const index = customers.findIndex((c) => c.id === id);
  if (index === -1) return false;
  customers.splice(index, 1);
  return true;
};

export const clubHandlers = [
  // ==========================================
  // 1. Quản lý Câu Lạc Bộ (Club Master)
  // ==========================================
  // Lấy toàn bộ danh sách câu lạc bộ
  http.get("/api/Club", () => {
    if (shouldPassthrough("club")) return passthrough();
    return HttpResponse.json(getMockClubs());
  }),

  // Lấy chi tiết câu lạc bộ theo mã
  http.get("/api/Club/:code", ({ params }) => {
    if (shouldPassthrough("club")) return passthrough();
    const club = findMockClub(String(params.code));
    if (!club) {
      return new HttpResponse(null, { status: 404, statusText: "Not Found" });
    }
    return HttpResponse.json(club);
  }),

  // Thêm mới câu lạc bộ
  http.post("/api/Club", async ({ request }) => {
    if (shouldPassthrough("club")) return passthrough();
    const body = (await request.json()) as any;
    const existing = findMockClub(body.code);
    if (existing) {
      return HttpResponse.json(
        { message: "Mã câu lạc bộ đã tồn tại" },
        { status: 400 },
      );
    }
    const clubs = getMockClubs();
    const newClub = { ...body, id: body.code };
    clubs.push(newClub);
    return HttpResponse.json(newClub, { status: 200 });
  }),

  // Cập nhật câu lạc bộ theo mã
  http.put("/api/Club/:code", async ({ params, request }) => {
    if (shouldPassthrough("club")) return passthrough();
    const code = String(params.code);
    const body = (await request.json()) as any;
    const club = findMockClub(code);
    if (!club) {
      return new HttpResponse(null, { status: 404, statusText: "Not Found" });
    }
    Object.assign(club, body);
    return HttpResponse.json(club);
  }),

  // Xóa câu lạc bộ theo mã
  http.delete("/api/Club/:code", ({ params }) => {
    if (shouldPassthrough("club")) return passthrough();
    return new HttpResponse("true", {
      headers: { "Content-Type": "text/plain" },
    });
  }),

  // ==========================================
  // 2. Ban điều hành CLB (Committee / Board)
  // ==========================================
  // Lấy danh sách ban điều hành của CLB
  http.get("/api/Club/:clubId/committee", ({ params }) => {
    if (shouldPassthrough("club")) return passthrough();
    const clubId = String(params.clubId);
    const list = findMockBoards(clubId);
    return HttpResponse.json(list);
  }),

  // Lấy chi tiết một thành viên BĐH
  http.get("/api/Club/:clubId/committee/:id", ({ params }) => {
    if (shouldPassthrough("club")) return passthrough();
    const clubId = String(params.clubId);
    const id = String(params.id);
    const item = findMockBoardById(clubId, id);
    if (!item) {
      return new HttpResponse(null, { status: 404, statusText: "Not Found" });
    }
    return HttpResponse.json(item);
  }),

  // Thêm thành viên BĐH vào CLB
  http.post("/api/Club/:clubId/committee", async ({ params, request }) => {
    if (shouldPassthrough("club")) return passthrough();
    const clubId = String(params.clubId);
    const body = (await request.json()) as BoardValues;
    const created = addMockBoard(clubId, body);
    return HttpResponse.json(created, { status: 201 });
  }),

  // Cập nhật thành viên BĐH
  http.put("/api/Club/:clubId/committee/:id", async ({ params, request }) => {
    if (shouldPassthrough("club")) return passthrough();
    const clubId = String(params.clubId);
    const id = String(params.id);
    const body = (await request.json()) as Partial<BoardValues>;
    const updated = updateMockBoard(clubId, id, body);
    if (!updated) {
      return new HttpResponse(null, { status: 404, statusText: "Not Found" });
    }
    return HttpResponse.json(updated);
  }),

  // Xóa thành viên BĐH khỏi CLB
  http.delete("/api/Club/:clubId/committee/:id", ({ params }) => {
    if (shouldPassthrough("club")) return passthrough();
    const id = String(params.id);
    const success = deleteMockBoard(id);
    if (!success) {
      return new HttpResponse(null, { status: 404, statusText: "Not Found" });
    }
    return HttpResponse.json({ success: true });
  }),

  // ==========================================
  // 3. Khách hàng trong CLB (Customers)
  // ==========================================
  // Lấy danh sách khách hàng theo loại (enterprise | individual | partner)
  http.get("/api/Club/:clubId/customers/:kind", ({ params }) => {
    if (shouldPassthrough("club")) return passthrough();
    const clubId = String(params.clubId);
    const kind = String(params.kind) as CustomerKind;
    const list = findMockCustomers(clubId, kind);
    return HttpResponse.json(list);
  }),

  // Lấy chi tiết khách hàng trong CLB
  http.get("/api/Club/:clubId/customers/:kind/:id", ({ params }) => {
    if (shouldPassthrough("club")) return passthrough();
    const clubId = String(params.clubId);
    const kind = String(params.kind) as CustomerKind;
    const id = String(params.id);
    const item = findMockCustomerById(clubId, kind, id);
    if (!item) {
      return new HttpResponse(null, { status: 404, statusText: "Not Found" });
    }
    return HttpResponse.json(item);
  }),

  // Thêm khách hàng vào CLB
  http.post("/api/Club/:clubId/customers/:kind", async ({ params, request }) => {
    if (shouldPassthrough("club")) return passthrough();
    const clubId = String(params.clubId);
    const kind = String(params.kind) as CustomerKind;
    const body = (await request.json()) as {
      partnerType?: PartnerKind;
      values: ClubCustomerValues;
    };
    const partnerType = body.partnerType || "";
    const values = body.values || (body as any);
    const created = addMockCustomer(clubId, kind, partnerType, values);
    return HttpResponse.json(created, { status: 201 });
  }),

  // Cập nhật khách hàng trong CLB
  http.put("/api/Club/:clubId/customers/:kind/:id", async ({ params, request }) => {
    if (shouldPassthrough("club")) return passthrough();
    const id = String(params.id);
    const body = (await request.json()) as Partial<ClubCustomerValues>;
    const updated = updateMockCustomer(id, body);
    if (!updated) {
      return new HttpResponse(null, { status: 404, statusText: "Not Found" });
    }
    return HttpResponse.json(updated);
  }),

  // Xóa khách hàng khỏi CLB
  http.delete("/api/Club/:clubId/customers/:kind/:id", ({ params }) => {
    if (shouldPassthrough("club")) return passthrough();
    const id = String(params.id);
    const success = deleteMockCustomer(id);
    if (!success) {
      return new HttpResponse(null, { status: 404, statusText: "Not Found" });
    }
    return HttpResponse.json({ success: true });
  }),
];

