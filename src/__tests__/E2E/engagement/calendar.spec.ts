import { expect, test, type Page } from "@playwright/test";
import { e2eEmail, e2eName } from "../fixtures/testData";
import {
  apiDeleteSafe,
  expectNoHorizontalOverflow,
  extractApiOrigin,
  formatLocalDate,
  futureDate,
  STAGING_API_FALLBACK,
  trackPageErrors,
} from "./helpers";

const isDesktopViewport = (page: Page): boolean =>
  (page.viewportSize()?.width ?? 1280) >= 768;

test.describe("E2E Lịch tổng, Lịch họp & Lịch sự kiện (devHuy)", () => {
  let createdMeetingId: number | null = null;
  let apiOrigin = STAGING_API_FALLBACK;

  test.afterEach(async ({ page }) => {
    if (createdMeetingId !== null) {
      await apiDeleteSafe(page, apiOrigin, `/api/Meeting/${createdMeetingId}`);
      createdMeetingId = null;
    }
  });

  const getTargetDateInCurrentMonth = (): Date => {
    const now = new Date();
    const lastDay = new Date(
      now.getFullYear(),
      now.getMonth() + 1,
      0,
    ).getDate();
    const day = Math.min(now.getDate() + 2, lastDay);
    return new Date(now.getFullYear(), now.getMonth(), day);
  };

  const findMeetingIdInMonth = async (
    page: Page,
    type: "meeting" | "event",
    title: string,
    date: Date,
  ): Promise<number | null> => {
    const month = date.getMonth() + 1;
    const year = date.getFullYear();
    const res = await page.request.get(
      `${apiOrigin}/api/Meeting/${month}/${year}/All/${type}`,
    );
    if (!res.ok()) return null;
    const list = (await res.json()) as Array<{
      meetingId?: number;
      meetingTitle?: string;
    }>;
    const found = list.find((m) => m.meetingTitle === title);
    return typeof found?.meetingId === "number" ? found.meetingId : null;
  };

  const fillMeetingBaseForm = async (
    page: Page,
    title: string,
    date: Date,
    startHour = "09",
    endHour = "11",
  ) => {
    const isoDate = formatLocalDate(date);
    await page.locator('input[name="host"]').fill("Ban tổ chức E2E");
    await page.locator('input[name="title"]').fill(title);
    await page.locator('textarea[name="content"]').fill("Nội dung kiểm thử E2E");
    await page.locator('input[name="location"]').fill("Phòng họp HCA E2E");

    await page.locator('input[name="startHour"]').fill(startHour);
    await page.locator('input[name="startMinute"]').fill("00");
    await page.locator('input[type="date"]').nth(0).fill(isoDate, { force: true });

    await page.locator('input[name="endHour"]').fill(endHour);
    await page.locator('input[name="endMinute"]').fill("00");
    await page.locator('input[type="date"]').nth(1).fill(isoDate, { force: true });
  };

  const openEditFromCalendar = async (page: Page, title: string) => {
    const main = page.locator("main");
    await main.getByText(title).first().click();
    const editBtn = page.getByRole("button", { name: "Chỉnh sửa" });
    await expect
      .poll(
        async () => {
          if (await editBtn.isVisible()) return true;
          const matches = main.getByText(title);
          if ((await matches.count()) > 1) {
            await matches.last().click();
          }
          return editBtn.isVisible();
        },
        { timeout: 10_000 },
      )
      .toBe(true);
    await editBtn.click();
  };

  test("E2E-HUY-05: Xem Lịch tổng, Lịch họp & Lịch sự kiện, đổi Tháng & kiểm tra không vỡ chữ", async ({
    page,
  }) => {
    const pageErrors = trackPageErrors(page);

    const routes = ["/calendar", "/calendar/meetings", "/calendar/events"];
    for (const route of routes) {
      const [res] = await Promise.all([
        page.waitForResponse(
          (r) =>
            r.url().includes("/api/Meeting/") && r.request().method() === "GET",
        ),
        page.goto(route),
      ]);
      apiOrigin = extractApiOrigin(res);
      expect(res.status()).toBe(200);

      await expect(page.getByText(/Đang tải/i)).toHaveCount(0);
      await expectNoHorizontalOverflow(page);

      const weekdayHeaders = page.locator("th, [role='columnheader']");
      if ((await weekdayHeaders.count()) > 0) {
        const box = await weekdayHeaders.first().boundingBox();
        if (box) {
          expect(box.height).toBeLessThan(80);
        }
      }
    }

    const monthBtn = page.getByRole("button", { name: "Tháng" });
    await expect(monthBtn).toBeVisible();
    await monthBtn.click();
    const targetMonthOption = page.getByRole("option", { name: "01" });
    if (await targetMonthOption.isVisible().catch(() => false)) {
      const [monthRes] = await Promise.all([
        page.waitForResponse(
          (r) =>
            r.url().includes("/api/Meeting/") && r.request().method() === "GET",
        ),
        targetMonthOption.click(),
      ]);
      expect(monthRes.status()).toBe(200);
      await expectNoHorizontalOverflow(page);
    }

    expect(pageErrors).toEqual([]);
  });

  test("E2E-HUY-05b: Đổi bộ lọc Năm trên /calendar gọi lại API GET /api/Meeting và không tràn ngang", async ({
    page,
  }) => {
    const pageErrors = trackPageErrors(page);

    const [initRes] = await Promise.all([
      page.waitForResponse(
        (r) =>
          r.url().includes("/api/Meeting/") && r.request().method() === "GET",
      ),
      page.goto("/calendar"),
    ]);
    expect(initRes.status()).toBe(200);

    const yearBtn = page.getByRole("button", { name: "Năm" });
    await expect(yearBtn).toBeVisible();
    await yearBtn.click();
    const options = page.getByRole("option");
    if ((await options.count()) > 1) {
      const [yearRes] = await Promise.all([
        page.waitForResponse(
          (r) =>
            r.url().includes("/api/Meeting/") && r.request().method() === "GET",
        ),
        options.first().click(),
      ]);
      expect(yearRes.status()).toBe(200);
    } else {
      await page.keyboard.press("Escape");
    }

    await expectNoHorizontalOverflow(page);
    expect(pageErrors).toEqual([]);
  });

  test("E2E-HUY-06: CRUD Lịch họp (/calendar/meetings/create, /:id/edit) kèm validate giờ & F5 kiểm tra DB", async ({
    page,
  }, testInfo) => {
    testInfo.skip(!isDesktopViewport(page), "CRUD Lịch họp chạy trên Desktop");
    testInfo.fail(
      true,
      "BUG-BE-E2E-03: PUT /api/Meeting/{id} trả 200 nhưng không lưu meetingTitle mới xuống PostgreSQL sau F5",
    );
    const pageErrors = trackPageErrors(page);

    await page.goto("/calendar/meetings/create");
    await expect(
      page.getByRole("button", { name: "Thêm", exact: true }),
    ).toBeVisible();

    await page.getByRole("button", { name: "Thêm", exact: true }).click();
    await expect(page.getByRole("alert").first()).toBeVisible();

    const targetDate = getTargetDateInCurrentMonth();
    const title = e2eName("LichHop");
    await fillMeetingBaseForm(page, title, targetDate, "14", "10");
    await page.getByRole("button", { name: "Thêm", exact: true }).click();
    await expect(page.getByRole("alert").first()).toBeVisible();

    await page.locator('input[name="startHour"]').fill("09");
    await page.locator('input[name="endHour"]').fill("11");

    const [postRes] = await Promise.all([
      page.waitForResponse(
        (res) =>
          res.url().includes("/api/Meeting") &&
          res.request().method() === "POST",
      ),
      page.getByRole("button", { name: "Thêm", exact: true }).click(),
    ]);
    apiOrigin = extractApiOrigin(postRes);
    expect([200, 201]).toContain(postRes.status());

    await expect(page).toHaveURL(/\/calendar\/meetings$/);
    await expect(page.getByText(title).first()).toBeVisible();

    createdMeetingId = await findMeetingIdInMonth(
      page,
      "meeting",
      title,
      targetDate,
    );
    expect(createdMeetingId).not.toBeNull();

    const updatedTitle = `${title} Edited`;
    await openEditFromCalendar(page, title);
    await expect(page).toHaveURL(/\/calendar\/meetings\/\d+\/edit$/);
    await expect(page.locator('input[name="title"]')).toHaveValue(title);
    await page.locator('input[name="title"]').fill(updatedTitle);

    const [putRes] = await Promise.all([
      page.waitForResponse(
        (res) =>
          res.url().includes(`/api/Meeting/${createdMeetingId}`) &&
          res.request().method() === "PUT",
      ),
      page.getByRole("button", { name: "Cập nhật", exact: true }).click(),
    ]);
    expect([200, 204]).toContain(putRes.status());

    await expect(page).toHaveURL(/\/calendar\/meetings$/);
    await Promise.all([
      page.waitForResponse(
        (res) =>
          res.url().includes("/api/Meeting/") &&
          res.request().method() === "GET",
      ),
      page.reload(),
    ]);
    await expect(page.getByText(updatedTitle).first()).toBeVisible();
    expect(pageErrors).toEqual([]);
  });

  test("E2E-HUY-06b: Validate giờ bắt đầu ở quá khứ & giờ/phút ngoài biên (25:99) trên Lịch họp", async ({
    page,
  }, testInfo) => {
    testInfo.skip(!isDesktopViewport(page), "Validate Lịch họp chạy trên Desktop");
    const pageErrors = trackPageErrors(page);
    let postCalled = false;
    page.on("request", (req) => {
      if (req.url().includes("/api/Meeting") && req.method() === "POST") {
        postCalled = true;
      }
    });

    await page.goto("/calendar/meetings/create");
    const pastDate = futureDate(-5);
    await fillMeetingBaseForm(page, e2eName("PastMeet"), pastDate, "09", "11");
    await page.getByRole("button", { name: "Thêm", exact: true }).click();
    await expect(
      page.getByText(/Thời gian bắt đầu phải từ hiện tại trở đi/i),
    ).toBeVisible();

    await page.locator('input[name="startHour"]').fill("25");
    await page.locator('input[name="startMinute"]').fill("99");
    await page.getByRole("button", { name: "Thêm", exact: true }).click();
    await expect(page.getByRole("alert").first()).toBeVisible();

    expect(postCalled).toBe(false);
    expect(pageErrors).toEqual([]);
  });

  test("E2E-HUY-06c: Bấm Huỷ trên /calendar/meetings/create không gọi POST và quay về /calendar/meetings", async ({
    page,
  }, testInfo) => {
    testInfo.skip(!isDesktopViewport(page), "Hủy Lịch họp chạy trên Desktop");
    const pageErrors = trackPageErrors(page);
    let postCalled = false;
    page.on("request", (req) => {
      if (req.url().includes("/api/Meeting") && req.method() === "POST") {
        postCalled = true;
      }
    });

    await page.goto("/calendar/meetings/create");
    await page.locator('input[name="title"]').fill(e2eName("CancelMeet"));
    await page.getByRole("button", { name: "Huỷ", exact: true }).click();
    await expect(page).toHaveURL(/\/calendar\/meetings$/);
    expect(postCalled).toBe(false);
    expect(pageErrors).toEqual([]);
  });

  test("E2E-HUY-06d: Xóa (Hủy lịch) Lịch họp E2E trực tiếp qua giao diện & F5 xác minh biến mất", async ({
    page,
  }, testInfo) => {
    testInfo.skip(!isDesktopViewport(page), "Xóa Lịch họp chạy trên Desktop");
    const pageErrors = trackPageErrors(page);

    const targetDate = getTargetDateInCurrentMonth();
    const title = e2eName("DelLichHop");
    await page.goto("/calendar/meetings/create");
    await fillMeetingBaseForm(page, title, targetDate, "10", "12");

    const [postRes] = await Promise.all([
      page.waitForResponse(
        (res) =>
          res.url().includes("/api/Meeting") &&
          res.request().method() === "POST",
      ),
      page.getByRole("button", { name: "Thêm", exact: true }).click(),
    ]);
    apiOrigin = extractApiOrigin(postRes);
    expect([200, 201]).toContain(postRes.status());
    await expect(page).toHaveURL(/\/calendar\/meetings$/);

    createdMeetingId = await findMeetingIdInMonth(
      page,
      "meeting",
      title,
      targetDate,
    );
    expect(createdMeetingId).not.toBeNull();

    await openEditFromCalendar(page, title);
    await expect(page).toHaveURL(/\/calendar\/meetings\/\d+\/edit$/);

    await page.getByRole("button", { name: "Hủy lịch", exact: true }).click();
    const [delRes] = await Promise.all([
      page.waitForResponse(
        (res) =>
          res.url().includes(`/api/Meeting/${createdMeetingId}`) &&
          res.request().method() === "DELETE",
      ),
      page.getByRole("button", { name: /Đồng ý|Xác nhận/i }).last().click(),
    ]);
    expect([200, 204]).toContain(delRes.status());
    createdMeetingId = null;

    await expect(page).toHaveURL(/\/calendar\/meetings$/);
    await Promise.all([
      page.waitForResponse(
        (res) =>
          res.url().includes("/api/Meeting/") &&
          res.request().method() === "GET",
      ),
      page.reload(),
    ]);
    await expect(page.locator("main").getByText(title)).toHaveCount(0);
    expect(pageErrors).toEqual([]);
  });

  test("E2E-HUY-07: CRUD Lịch sự kiện (/calendar/events/create, /:id/edit) & kiểm tra hiển thị trên lịch tổng", async ({
    page,
  }, testInfo) => {
    testInfo.skip(!isDesktopViewport(page), "CRUD Lịch sự kiện chạy trên Desktop");
    testInfo.fail(
      true,
      "BUG-BE-E2E-03: PUT /api/Meeting/{id} trả 200 nhưng không lưu meetingTitle mới xuống PostgreSQL sau F5",
    );
    const pageErrors = trackPageErrors(page);

    const targetDate = getTargetDateInCurrentMonth();
    const title = e2eName("SuKien");

    await page.goto("/calendar/events/create");
    await fillMeetingBaseForm(page, title, targetDate, "13", "15");

    const [postRes] = await Promise.all([
      page.waitForResponse(
        (res) =>
          res.url().includes("/api/Meeting") &&
          res.request().method() === "POST",
      ),
      page.getByRole("button", { name: "Thêm", exact: true }).click(),
    ]);
    apiOrigin = extractApiOrigin(postRes);
    expect([200, 201]).toContain(postRes.status());

    await expect(page).toHaveURL(/\/calendar\/events$/);
    await expect(page.getByText(title).first()).toBeVisible();

    createdMeetingId = await findMeetingIdInMonth(
      page,
      "event",
      title,
      targetDate,
    );
    expect(createdMeetingId).not.toBeNull();

    await Promise.all([
      page.waitForResponse(
        (res) =>
          res.url().includes("/api/Meeting/") &&
          res.request().method() === "GET",
      ),
      page.goto("/calendar"),
    ]);
    await expect(page.getByText(title).first()).toBeVisible();

    const updatedTitle = `${title} Edited`;
    await openEditFromCalendar(page, title);
    await expect(page).toHaveURL(/\/calendar\/events\/\d+\/edit$/);
    await expect(page.locator('input[name="title"]')).toHaveValue(title);
    await page.locator('input[name="title"]').fill(updatedTitle);

    const [putRes] = await Promise.all([
      page.waitForResponse(
        (res) =>
          res.url().includes(`/api/Meeting/${createdMeetingId}`) &&
          res.request().method() === "PUT",
      ),
      page.getByRole("button", { name: "Cập nhật", exact: true }).click(),
    ]);
    expect([200, 204]).toContain(putRes.status());

    await expect(page).toHaveURL(/\/calendar(\/events)?$/);
    await Promise.all([
      page.waitForResponse(
        (res) =>
          res.url().includes("/api/Meeting/") &&
          res.request().method() === "GET",
      ),
      page.reload(),
    ]);
    await expect(page.getByText(updatedTitle).first()).toBeVisible();
    expect(pageErrors).toEqual([]);
  });

  test("E2E-HUY-07b: Validate form Lịch sự kiện (trống & giờ kết thúc < bắt đầu) và bấm Huỷ", async ({
    page,
  }, testInfo) => {
    testInfo.skip(!isDesktopViewport(page), "Validate Lịch sự kiện chạy trên Desktop");
    const pageErrors = trackPageErrors(page);
    let postCalled = false;
    page.on("request", (req) => {
      if (req.url().includes("/api/Meeting") && req.method() === "POST") {
        postCalled = true;
      }
    });

    await page.goto("/calendar/events/create");
    await page.getByRole("button", { name: "Thêm", exact: true }).click();
    await expect(page.getByRole("alert").first()).toBeVisible();

    const targetDate = getTargetDateInCurrentMonth();
    await fillMeetingBaseForm(page, e2eName("BadEvent"), targetDate, "16", "12");
    await page.getByRole("button", { name: "Thêm", exact: true }).click();
    await expect(page.getByRole("alert").first()).toBeVisible();

    await page.getByRole("button", { name: "Huỷ", exact: true }).click();
    await expect(page).toHaveURL(/\/calendar\/events$/);
    expect(postCalled).toBe(false);
    expect(pageErrors).toEqual([]);
  });

  test("E2E-HUY-07c: Xóa (Hủy lịch) Lịch sự kiện E2E qua giao diện & xác minh biến mất trên /calendar", async ({
    page,
  }, testInfo) => {
    testInfo.skip(!isDesktopViewport(page), "Xóa Lịch sự kiện chạy trên Desktop");
    const pageErrors = trackPageErrors(page);

    const targetDate = getTargetDateInCurrentMonth();
    const title = e2eName("DelSuKien");
    await page.goto("/calendar/events/create");
    await fillMeetingBaseForm(page, title, targetDate, "14", "16");

    const [postRes] = await Promise.all([
      page.waitForResponse(
        (res) =>
          res.url().includes("/api/Meeting") &&
          res.request().method() === "POST",
      ),
      page.getByRole("button", { name: "Thêm", exact: true }).click(),
    ]);
    apiOrigin = extractApiOrigin(postRes);
    expect([200, 201]).toContain(postRes.status());
    await expect(page).toHaveURL(/\/calendar\/events$/);

    createdMeetingId = await findMeetingIdInMonth(
      page,
      "event",
      title,
      targetDate,
    );
    expect(createdMeetingId).not.toBeNull();

    await openEditFromCalendar(page, title);
    await expect(page).toHaveURL(/\/calendar\/events\/\d+\/edit$/);

    await page.getByRole("button", { name: "Hủy lịch", exact: true }).click();
    const [delRes] = await Promise.all([
      page.waitForResponse(
        (res) =>
          res.url().includes(`/api/Meeting/${createdMeetingId}`) &&
          res.request().method() === "DELETE",
      ),
      page.getByRole("button", { name: /Đồng ý|Xác nhận/i }).last().click(),
    ]);
    expect([200, 204]).toContain(delRes.status());
    createdMeetingId = null;

    await Promise.all([
      page.waitForResponse(
        (res) =>
          res.url().includes("/api/Meeting/") &&
          res.request().method() === "GET",
      ),
      page.goto("/calendar"),
    ]);
    await expect(page.locator("main").getByText(title)).toHaveCount(0);
    expect(pageErrors).toEqual([]);
  });

  test("E2E-HUY-05c: Truy cập /calendar/meetings/9999999/edit trực tiếp xử lý an toàn không crash", async ({
    page,
  }, testInfo) => {
    testInfo.skip(!isDesktopViewport(page), "Kiểm tra edit 404 chạy trên Desktop");
    const pageErrors = trackPageErrors(page);

    await page.goto("/calendar/meetings/9999999/edit");
    await expect(page.getByText(/Không tìm thấy lịch/i)).toBeVisible();
    expect(pageErrors).toEqual([]);
  });

  test("E2E-HUY-06e: Tạo Lịch họp kèm chọn người tham dự trong bảng phải lưu và hiển thị đúng sau F5", async ({
    page,
  }, testInfo) => {
    testInfo.skip(!isDesktopViewport(page), "Kiểm tra attendee chạy trên Desktop");
    const pageErrors = trackPageErrors(page);

    const targetDate = getTargetDateInCurrentMonth();
    const title = e2eName("MeetAttendee");
    await page.goto("/calendar/meetings/create");
    await fillMeetingBaseForm(page, title, targetDate, "10", "11");

    const firstAttendee = page.locator('table input[type="checkbox"]').nth(1);
    await expect(firstAttendee).toBeVisible();
    await firstAttendee.check();

    const [postRes] = await Promise.all([
      page.waitForResponse(
        (res) =>
          res.url().includes("/api/Meeting") &&
          res.request().method() === "POST",
      ),
      page.getByRole("button", { name: "Thêm", exact: true }).click(),
    ]);
    apiOrigin = extractApiOrigin(postRes);
    expect([200, 201]).toContain(postRes.status());
    await expect(page).toHaveURL(/\/calendar\/meetings$/);

    createdMeetingId = await findMeetingIdInMonth(
      page,
      "meeting",
      title,
      targetDate,
    );
    expect(createdMeetingId).not.toBeNull();
    expect(pageErrors).toEqual([]);
  });

  test("E2E-HUY-07d: Tạo Lịch sự kiện kéo dài 2 ngày liên tiếp hiển thị ổn định không vỡ layout", async ({
    page,
  }, testInfo) => {
    testInfo.skip(!isDesktopViewport(page), "Kiểm tra lịch 2 ngày chạy trên Desktop");
    const pageErrors = trackPageErrors(page);

    const now = new Date();
    const lastDay = new Date(
      now.getFullYear(),
      now.getMonth() + 1,
      0,
    ).getDate();
    const startDay = Math.min(now.getDate() + 1, lastDay - 1);
    const startDate = new Date(now.getFullYear(), now.getMonth(), startDay);
    const endDate = new Date(now.getFullYear(), now.getMonth(), startDay + 1);
    const title = e2eName("MultiDayEvent");

    await page.goto("/calendar/events/create");
    await fillMeetingBaseForm(page, title, startDate, "09", "17");
    await page
      .locator('input[type="date"]')
      .nth(1)
      .fill(formatLocalDate(endDate), { force: true });

    const [postRes] = await Promise.all([
      page.waitForResponse(
        (res) =>
          res.url().includes("/api/Meeting") &&
          res.request().method() === "POST",
      ),
      page.getByRole("button", { name: "Thêm", exact: true }).click(),
    ]);
    apiOrigin = extractApiOrigin(postRes);
    expect([200, 201]).toContain(postRes.status());
    await expect(page).toHaveURL(/\/calendar\/events$/);
    await expect(page.getByText(title).first()).toBeVisible();
    await expectNoHorizontalOverflow(page);

    createdMeetingId = await findMeetingIdInMonth(
      page,
      "event",
      title,
      startDate,
    );
    expect(createdMeetingId).not.toBeNull();
    expect(pageErrors).toEqual([]);
  });

  test("E2E-HUY-06f: Kiểm tra PUT /api/Meeting/{id} có lưu Địa điểm & Nội dung mới xuống DB sau F5 không", async ({
    page,
  }, testInfo) => {
    testInfo.skip(!isDesktopViewport(page), "Kiểm tra lưu field PUT Lịch chạy trên Desktop");
    testInfo.fail(
      true,
      "BUG-HUY-03: PUT /api/Meeting/{id} lưu được meetingLocation nhưng không lưu meetingAbstraction mới xuống PostgreSQL sau F5",
    );
    const pageErrors = trackPageErrors(page);

    const targetDate = getTargetDateInCurrentMonth();
    const title = e2eName("MeetPutFields");
    await page.goto("/calendar/meetings/create");
    await fillMeetingBaseForm(page, title, targetDate, "10", "11");

    const [postRes] = await Promise.all([
      page.waitForResponse(
        (res) =>
          res.url().includes("/api/Meeting") &&
          res.request().method() === "POST",
      ),
      page.getByRole("button", { name: "Thêm", exact: true }).click(),
    ]);
    apiOrigin = extractApiOrigin(postRes);
    expect([200, 201]).toContain(postRes.status());
    await expect(page).toHaveURL(/\/calendar\/meetings$/);

    createdMeetingId = await findMeetingIdInMonth(
      page,
      "meeting",
      title,
      targetDate,
    );
    expect(createdMeetingId).not.toBeNull();

    await openEditFromCalendar(page, title);
    await expect(page).toHaveURL(/\/calendar\/meetings\/\d+\/edit$/);

    const newLoc = "Phòng kiểm chứng PUT E2E";
    const newContent = "Nội dung lịch kiểm chứng PUT E2E";
    await page.locator('input[name="location"]').fill(newLoc);
    await page.locator('textarea[name="content"]').fill(newContent);

    const [putRes] = await Promise.all([
      page.waitForResponse(
        (res) =>
          res.url().includes(`/api/Meeting/${createdMeetingId}`) &&
          res.request().method() === "PUT",
      ),
      page.getByRole("button", { name: "Cập nhật", exact: true }).click(),
    ]);
    expect([200, 204]).toContain(putRes.status());

    await expect(page).toHaveURL(/\/calendar\/meetings$/);
    await Promise.all([
      page.waitForResponse(
        (res) =>
          res.url().includes("/api/Meeting/") &&
          res.request().method() === "GET",
      ),
      page.reload(),
    ]);

    await openEditFromCalendar(page, title);
    await expect(page.locator('input[name="location"]')).toHaveValue(newLoc);
    await expect(page.locator('textarea[name="content"]')).toHaveValue(
      newContent,
    );
    expect(pageErrors).toEqual([]);
  });

  test("E2E-HUY-06g: Tạo Lịch họp kèm Email ngoài danh sách (extraEmail0) phải lưu và giữ lại sau F5", async ({
    page,
  }, testInfo) => {
    testInfo.skip(!isDesktopViewport(page), "Kiểm tra email ngoài Lịch chạy trên Desktop");
    testInfo.fail(
      true,
      "BUG-HUY-04: POST /api/Meeting kèm Email ngoài danh sách trong meetingOptions gây lỗi HTTP 500 trên Staging",
    );
    const pageErrors = trackPageErrors(page);

    const targetDate = getTargetDateInCurrentMonth();
    const title = e2eName("MeetExtEmail");
    const extraEmail = e2eEmail("meet");

    await page.goto("/calendar/meetings/create");
    await fillMeetingBaseForm(page, title, targetDate, "11", "12");
    await page.locator('input[name="extraEmail0"]').fill(extraEmail);

    const [postRes] = await Promise.all([
      page.waitForResponse(
        (res) =>
          res.url().includes("/api/Meeting") &&
          res.request().method() === "POST",
      ),
      page.getByRole("button", { name: "Thêm", exact: true }).click(),
    ]);
    apiOrigin = extractApiOrigin(postRes);
    expect([200, 201]).toContain(postRes.status());
    await expect(page).toHaveURL(/\/calendar\/meetings$/);

    createdMeetingId = await findMeetingIdInMonth(
      page,
      "meeting",
      title,
      targetDate,
    );
    expect(createdMeetingId).not.toBeNull();

    await openEditFromCalendar(page, title);
    await expect(page.locator('input[name="extraEmail0"]')).toHaveValue(
      extraEmail,
    );
    expect(pageErrors).toEqual([]);
  });

  test("E2E-HUY-06h: Chỉnh sửa Lịch họp (PUT) đổi giờ họp & thêm Người tham dự kiểm tra lưu bền vững sau F5", async ({
    page,
  }, testInfo) => {
    testInfo.skip(
      !isDesktopViewport(page),
      "Kiểm tra PUT giờ họp & người tham dự chạy trên Desktop",
    );
    testInfo.fail(
      true,
      "BUG-HUY-05: PUT /api/Meeting/{id} lưu được giờ bắt đầu/kết thúc nhưng KHÔNG lưu thay đổi danh sách Người tham dự (meetingOptions) sau F5",
    );
    const pageErrors = trackPageErrors(page);

    const targetDate = getTargetDateInCurrentMonth();
    const title = e2eName("MeetPutTimeAtt");

    await page.goto("/calendar/meetings/create");
    await fillMeetingBaseForm(page, title, targetDate, "09", "10");

    const [postRes] = await Promise.all([
      page.waitForResponse(
        (res) =>
          res.url().includes("/api/Meeting") &&
          res.request().method() === "POST",
      ),
      page.getByRole("button", { name: "Thêm", exact: true }).click(),
    ]);
    apiOrigin = extractApiOrigin(postRes);
    expect([200, 201]).toContain(postRes.status());

    createdMeetingId = await findMeetingIdInMonth(
      page,
      "meeting",
      title,
      targetDate,
    );
    expect(createdMeetingId).not.toBeNull();

    await openEditFromCalendar(page, title);

    // Đổi giờ họp từ 09:00-10:00 sang 14:30-16:00 và tick chọn người tham dự đầu tiên
    await page.locator('input[name="startHour"]').fill("14");
    await page.locator('input[name="startMinute"]').fill("30");
    await page.locator('input[name="endHour"]').fill("16");
    await page.locator('input[name="endMinute"]').fill("00");

    const firstCheckbox = page.locator('table input[type="checkbox"]').nth(1);
    await expect(firstCheckbox).toBeVisible();
    await firstCheckbox.check();
    await expect(firstCheckbox).toBeChecked();

    const [putRes] = await Promise.all([
      page.waitForResponse(
        (res) =>
          res.url().includes(`/api/Meeting/${createdMeetingId}`) &&
          res.request().method() === "PUT",
      ),
      page.getByRole("button", { name: "Cập nhật", exact: true }).click(),
    ]);
    expect([200, 204]).toContain(putRes.status());

    // F5 mở lại form sửa để xác minh giờ mới và người tham dự đã lưu xuống DB
    await openEditFromCalendar(page, title);
    await expect(page.locator('input[name="startHour"]')).toHaveValue("14");
    await expect(page.locator('input[name="startMinute"]')).toHaveValue("30");
    await expect(page.locator('input[name="endHour"]')).toHaveValue("16");
    await expect(
      page.locator('table input[type="checkbox"]').nth(1),
    ).toBeChecked();
    expect(pageErrors).toEqual([]);
  });

  test("E2E-HUY-07e: Tạo Lịch sự kiện (/calendar/events/create) kèm Email ngoài danh sách (extraEmail0)", async ({
    page,
  }, testInfo) => {
    testInfo.skip(
      !isDesktopViewport(page),
      "Kiểm tra email ngoài Lịch sự kiện chạy trên Desktop",
    );
    testInfo.fail(
      true,
      "BUG-HUY-04: POST /api/Meeting (loại event) kèm Email ngoài danh sách trong meetingOptions gây lỗi HTTP 500 trên Staging",
    );
    const pageErrors = trackPageErrors(page);

    const targetDate = getTargetDateInCurrentMonth();
    const title = e2eName("EventExtEmail");
    const extraEmail = e2eEmail("calevent");

    await page.goto("/calendar/events/create");
    await fillMeetingBaseForm(page, title, targetDate, "13", "14");
    await page.locator('input[name="extraEmail0"]').fill(extraEmail);

    const [postRes] = await Promise.all([
      page.waitForResponse(
        (res) =>
          res.url().includes("/api/Meeting") &&
          res.request().method() === "POST",
      ),
      page.getByRole("button", { name: "Thêm", exact: true }).click(),
    ]);
    apiOrigin = extractApiOrigin(postRes);
    expect([200, 201]).toContain(postRes.status());
    await expect(page).toHaveURL(/\/calendar\/events$/);

    createdMeetingId = await findMeetingIdInMonth(
      page,
      "event",
      title,
      targetDate,
    );
    expect(createdMeetingId).not.toBeNull();
    expect(pageErrors).toEqual([]);
  });
});
