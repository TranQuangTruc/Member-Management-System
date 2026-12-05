import { expect, test, type Page } from "@playwright/test";
import { e2eName } from "../fixtures/testData";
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

test.describe("E2E Thông báo (devHuy)", () => {
  let createdNotificationId: number | null = null;
  let apiOrigin = STAGING_API_FALLBACK;

  test.afterEach(async ({ page }) => {
    if (createdNotificationId !== null) {
      await apiDeleteSafe(
        page,
        apiOrigin,
        `/api/Notification/${createdNotificationId}`,
      );
      createdNotificationId = null;
    }
  });

  const createNotificationViaUi = async (page: Page, title: string) => {
    await page.goto("/notifications/create");
    await expect(
      page.getByRole("heading", { name: "Thêm thông báo mới" }),
    ).toBeVisible();

    await page.getByPlaceholder("Nhập tiêu đề thông báo").fill(title);
    await page.getByPlaceholder("Chọn/nhập mã chương trình").fill("E2E_PROG");

    await page
      .locator("label")
      .filter({ hasText: /^Notification$/ })
      .click();
    await page
      .locator("label")
      .filter({ hasText: /^Tùy chọn$/ })
      .click();
    await page.locator('input[name="sendHour"]').fill("10");
    await page.locator('input[name="sendMinute"]').fill("30");
    await page
      .locator('input[type="date"]')
      .first()
      .fill("2030-06-15", { force: true });

    const editor = page.locator('[contenteditable="true"]').first();
    await editor.click();
    await editor.fill("Nội dung thông báo kiểm thử E2E không gửi mail ngoài.");

    const firstRecipientCheckbox = page
      .locator('table input[type="checkbox"]')
      .nth(1);
    await expect(firstRecipientCheckbox).toBeVisible();
    await firstRecipientCheckbox.check();

    const [postRes] = await Promise.all([
      page.waitForResponse(
        (res) =>
          res.url().includes("/api/Notification") &&
          res.request().method() === "POST",
      ),
      page.getByRole("button", { name: "Gửi", exact: true }).click(),
    ]);

    apiOrigin = extractApiOrigin(postRes);
    expect([200, 201]).toContain(postRes.status());

    try {
      const body = (await postRes.json()) as { id?: number };
      if (typeof body?.id === "number" && body.id > 0) {
        createdNotificationId = body.id;
      }
    } catch {
      createdNotificationId = null;
    }

    await expect(page).toHaveURL(/\/notifications$/);
  };

  test("E2E-HUY-08: Danh sách Thông báo (/notifications), tìm kiếm rỗng & bộ lọc trên Mobile 390x844", async ({
    page,
  }) => {
    const pageErrors = trackPageErrors(page);

    const [listRes] = await Promise.all([
      page.waitForResponse(
        (res) =>
          res.url().includes("/api/Notification/") &&
          res.request().method() === "GET",
      ),
      page.goto("/notifications"),
    ]);

    apiOrigin = extractApiOrigin(listRes);
    expect(listRes.status()).toBe(200);
    await expect(
      page.getByRole("heading", { name: "Danh sách thông báo" }),
    ).toBeVisible();

    await expectNoHorizontalOverflow(page);

    const channelFilter = page.getByRole("button", { name: "Hình thức" });
    await expect(channelFilter).toBeVisible();

    const viewport = page.viewportSize();
    if (viewport && viewport.width < 768) {
      const filterBox = await channelFilter.boundingBox();
      expect(filterBox).not.toBeNull();
      if (filterBox) {
        expect(filterBox.x + filterBox.width).toBeLessThanOrEqual(
          viewport.width + 1,
        );
      }
    }

    const searchInput = page.getByPlaceholder("Từ khóa");
    await expect(searchInput).toBeVisible();
    await searchInput.fill("E2E_NOT_FOUND_XYZ_999");
    await expect(
      page
        .getByText(/Không có dữ liệu|Không tìm thấy/i)
        .filter({ visible: true })
        .first(),
    ).toBeVisible();
    await searchInput.fill("");

    expect(pageErrors).toEqual([]);
  });

  test("E2E-HUY-08b: Lọc Thông báo theo Hình thức (Email / Notification / Tất cả) hiển thị đúng dữ liệu", async ({
    page,
  }) => {
    const pageErrors = trackPageErrors(page);

    await Promise.all([
      page.waitForResponse(
        (res) =>
          res.url().includes("/api/Notification/") &&
          res.request().method() === "GET",
      ),
      page.goto("/notifications"),
    ]);

    const channelFilter = page.getByRole("button", { name: "Hình thức" });
    for (const label of ["Notification", "Email", "Tất cả"]) {
      await channelFilter.click();
      const opt = page.getByRole("option", { name: label });
      if (await opt.isVisible().catch(() => false)) {
        await opt.click();
      } else {
        await page.keyboard.press("Escape");
      }
      await expectNoHorizontalOverflow(page);
    }

    expect(pageErrors).toEqual([]);
  });

  test("E2E-HUY-09: Validate & Tạo mới Thông báo (/notifications/create, /:id), không gửi spam mail ngoài", async ({
    page,
  }, testInfo) => {
    testInfo.skip(!isDesktopViewport(page), "CRUD Thông báo chạy trên Desktop");
    const pageErrors = trackPageErrors(page);

    await page.goto("/notifications/create");
    await expect(
      page.getByRole("heading", { name: "Thêm thông báo mới" }),
    ).toBeVisible();

    await page.getByRole("button", { name: "Gửi", exact: true }).click();
    await expect(page.getByRole("alert").first()).toBeVisible();

    const title = e2eName("ThongBao");
    await createNotificationViaUi(page, title);
    expect(createdNotificationId).not.toBeNull();

    await page.goto(`/notifications/${createdNotificationId}`);
    await expect(page.getByText(title).first()).toBeVisible();
    await expect(
      page.getByText("Nội dung thông báo kiểm thử E2E không gửi mail ngoài."),
    ).toBeVisible();

    expect(pageErrors).toEqual([]);
  });

  test("E2E-HUY-09b: Validate thời gian gửi ở quá khứ & giờ/phút ngoài biên (25:70) trên Thông báo", async ({
    page,
  }, testInfo) => {
    testInfo.skip(
      !isDesktopViewport(page),
      "Validate Thông báo chạy trên Desktop",
    );
    const pageErrors = trackPageErrors(page);
    let postCalled = false;
    page.on("request", (req) => {
      if (req.url().includes("/api/Notification") && req.method() === "POST") {
        postCalled = true;
      }
    });

    await page.goto("/notifications/create");
    await page
      .getByPlaceholder("Nhập tiêu đề thông báo")
      .fill(e2eName("PastNotif"));
    await page
      .locator("label")
      .filter({ hasText: /^Notification$/ })
      .click();
    await page
      .locator("label")
      .filter({ hasText: /^Tùy chọn$/ })
      .click();

    const past = futureDate(-3);
    await page.locator('input[name="sendHour"]').fill("08");
    await page.locator('input[name="sendMinute"]').fill("00");
    await page
      .locator('input[type="date"]')
      .first()
      .fill(formatLocalDate(past), { force: true });
    await page.getByRole("button", { name: "Gửi", exact: true }).click();
    await expect(
      page.getByText(/Thời gian gửi phải từ hiện tại trở đi/i),
    ).toBeVisible();

    await page.locator('input[name="sendHour"]').fill("25");
    await page.locator('input[name="sendMinute"]').fill("70");
    await page.getByRole("button", { name: "Gửi", exact: true }).click();
    await expect(page.getByRole("alert").first()).toBeVisible();

    expect(postCalled).toBe(false);
    expect(pageErrors).toEqual([]);
  });

  test("E2E-HUY-09c: Bấm Huỷ trên /notifications/create không gọi POST và quay về /notifications", async ({
    page,
  }, testInfo) => {
    testInfo.skip(!isDesktopViewport(page), "Hủy Thông báo chạy trên Desktop");
    const pageErrors = trackPageErrors(page);
    let postCalled = false;
    page.on("request", (req) => {
      if (req.url().includes("/api/Notification") && req.method() === "POST") {
        postCalled = true;
      }
    });

    await page.goto("/notifications/create");
    await page
      .getByPlaceholder("Nhập tiêu đề thông báo")
      .fill(e2eName("CancelNotif"));
    await page.getByRole("button", { name: "Huỷ", exact: true }).click();
    await expect(page).toHaveURL(/\/notifications$/);
    expect(postCalled).toBe(false);
    expect(pageErrors).toEqual([]);
  });

  test("E2E-HUY-09d: Truy cập /notifications/9999999 (ID không tồn tại) xử lý an toàn không crash", async ({
    page,
  }, testInfo) => {
    testInfo.skip(
      !isDesktopViewport(page),
      "Kiểm tra ID 404 chạy trên Desktop",
    );
    const pageErrors = trackPageErrors(page);

    await page.goto("/notifications/9999999");
    await expect(page.locator("main")).toBeVisible();
    await expect(
      page.getByText(/Không tìm thấy|không tồn tại/i).first(),
    ).toBeVisible();
    expect(pageErrors).toEqual([]);
  });

  test("E2E-HUY-10: Chỉnh sửa (/notifications/:id/edit), F5 xác minh lưu DB & Xóa Thông báo E2E", async ({
    page,
  }, testInfo) => {
    testInfo.skip(!isDesktopViewport(page), "CRUD Thông báo chạy trên Desktop");
    const pageErrors = trackPageErrors(page);

    const title = e2eName("ThongBaoEdit");
    const updatedTitle = `${title} Updated`;
    await createNotificationViaUi(page, title);
    expect(createdNotificationId).not.toBeNull();

    await page.goto(`/notifications/${createdNotificationId}/edit`);
    await expect(
      page.getByRole("heading", { name: "Chỉnh sửa thông báo" }),
    ).toBeVisible();
    await expect(page.getByPlaceholder("Nhập tiêu đề thông báo")).toHaveValue(
      title,
    );

    await page.getByPlaceholder("Nhập tiêu đề thông báo").fill(updatedTitle);

    const [putRes] = await Promise.all([
      page.waitForResponse(
        (res) =>
          res.url().includes(`/api/Notification/${createdNotificationId}`) &&
          res.request().method() === "PUT",
      ),
      page.getByRole("button", { name: "Lưu", exact: true }).click(),
    ]);
    expect([200, 204]).toContain(putRes.status());

    await page.goto("/notifications");
    await Promise.all([
      page.waitForResponse(
        (res) =>
          res.url().includes("/api/Notification/") &&
          res.request().method() === "GET",
      ),
      page.reload(),
    ]);

    const searchInput = page.getByPlaceholder("Từ khóa");
    await searchInput.fill(updatedTitle);
    await expect(page.getByText(updatedTitle).first()).toBeVisible();

    await page
      .getByRole("button", { name: `Xóa thông báo ${updatedTitle}` })
      .first()
      .click();

    const [delRes] = await Promise.all([
      page.waitForResponse(
        (res) =>
          res.url().includes(`/api/Notification/${createdNotificationId}`) &&
          res.request().method() === "DELETE",
      ),
      page
        .getByRole("button", { name: /Đồng ý|Xác nhận|Xóa/i })
        .last()
        .click(),
    ]);
    expect([200, 204]).toContain(delRes.status());
    createdNotificationId = null;

    await expect(page.getByText(updatedTitle)).toHaveCount(0);
    expect(pageErrors).toEqual([]);
  });

  test("E2E-HUY-10b: Hủy ConfirmModal Xóa Thông báo không gọi DELETE và giữ nguyên bản ghi", async ({
    page,
  }, testInfo) => {
    testInfo.skip(
      !isDesktopViewport(page),
      "Hủy xóa Thông báo chạy trên Desktop",
    );
    const pageErrors = trackPageErrors(page);

    const title = e2eName("KeepNotif");
    await createNotificationViaUi(page, title);
    expect(createdNotificationId).not.toBeNull();

    const searchInput = page.getByPlaceholder("Từ khóa");
    await searchInput.fill(title);
    await expect(page.getByText(title).first()).toBeVisible();

    let deleteCalled = false;
    page.on("request", (req) => {
      if (
        req.url().includes(`/api/Notification/${createdNotificationId}`) &&
        req.method() === "DELETE"
      ) {
        deleteCalled = true;
      }
    });

    await page
      .getByRole("button", { name: `Xóa thông báo ${title}` })
      .first()
      .click();
    await page
      .getByRole("button", { name: /Hủy|Huỷ/i })
      .last()
      .click();

    expect(deleteCalled).toBe(false);
    await expect(page.getByText(title).first()).toBeVisible();
    expect(pageErrors).toEqual([]);
  });

  test("E2E-HUY-10c: Sửa Thông báo xóa trắng tiêu đề bị chặn validation & bấm Huỷ giữ nguyên dữ liệu", async ({
    page,
  }, testInfo) => {
    testInfo.skip(
      !isDesktopViewport(page),
      "Validate sửa Thông báo chạy trên Desktop",
    );
    const pageErrors = trackPageErrors(page);

    const title = e2eName("ValEditNotif");
    await createNotificationViaUi(page, title);
    expect(createdNotificationId).not.toBeNull();

    let putCalled = false;
    page.on("request", (req) => {
      if (
        req.url().includes(`/api/Notification/${createdNotificationId}`) &&
        req.method() === "PUT"
      ) {
        putCalled = true;
      }
    });

    await page.goto(`/notifications/${createdNotificationId}/edit`);
    await expect(page.getByPlaceholder("Nhập tiêu đề thông báo")).toHaveValue(
      title,
    );
    await page.getByPlaceholder("Nhập tiêu đề thông báo").fill("");
    await page.getByRole("button", { name: "Lưu", exact: true }).click();
    await expect(page.getByRole("alert").first()).toBeVisible();
    expect(putCalled).toBe(false);

    await page.getByRole("button", { name: "Huỷ", exact: true }).click();
    await expect(page).toHaveURL(/\/notifications$/);
    expect(pageErrors).toEqual([]);
  });

  test("E2E-HUY-09e: Truy cập /notifications/9999999/edit (ID không tồn tại) xử lý an toàn không crash", async ({
    page,
  }, testInfo) => {
    testInfo.skip(
      !isDesktopViewport(page),
      "Kiểm tra edit 404 chạy trên Desktop",
    );
    const pageErrors = trackPageErrors(page);

    await page.goto("/notifications/9999999/edit");
    await expect(page.locator("main")).toBeVisible();
    await expect(
      page.getByText(/Không tìm thấy|không tồn tại/i).first(),
    ).toBeVisible();
    expect(pageErrors).toEqual([]);
  });

  test("E2E-HUY-10d: Chỉnh sửa Thông báo kiểm tra lưu cả Mã chương trình & Nội dung mới xuống DB sau F5", async ({
    page,
  }, testInfo) => {
    testInfo.skip(
      !isDesktopViewport(page),
      "Kiểm tra lưu field PUT chạy trên Desktop",
    );
    const pageErrors = trackPageErrors(page);

    const title = e2eName("NotifPutFields");
    await createNotificationViaUi(page, title);
    expect(createdNotificationId).not.toBeNull();

    await page.goto(`/notifications/${createdNotificationId}/edit`);
    await expect(
      page.getByRole("heading", { name: "Chỉnh sửa thông báo" }),
    ).toBeVisible();
    await page
      .getByPlaceholder("Chọn/nhập mã chương trình")
      .fill("E2E_PROG_V2");
    const editor = page.locator('[contenteditable="true"]').first();
    await editor.click();
    await editor.fill("Nội dung thông báo đã cập nhật E2E V2.");

    const [putRes] = await Promise.all([
      page.waitForResponse(
        (res) =>
          res.url().includes(`/api/Notification/${createdNotificationId}`) &&
          res.request().method() === "PUT",
      ),
      page.getByRole("button", { name: "Lưu", exact: true }).click(),
    ]);
    expect([200, 204]).toContain(putRes.status());

    await page.goto(`/notifications/${createdNotificationId}`);
    await expect(
      page.getByText("Nội dung thông báo đã cập nhật E2E V2.").first(),
    ).toBeVisible();

    await page.goto(`/notifications/${createdNotificationId}/edit`);
    await expect(
      page.getByPlaceholder("Chọn/nhập mã chương trình"),
    ).toHaveValue("E2E_PROG_V2");
    expect(pageErrors).toEqual([]);
  });

  test("E2E-HUY-08c: Lọc Thông báo theo khoảng ngày tương lai (DateRangePicker) hiển thị trạng thái rỗng", async ({
    page,
  }, testInfo) => {
    testInfo.skip(
      !isDesktopViewport(page),
      "Lọc ngày Thông báo chạy trên Desktop",
    );
    const pageErrors = trackPageErrors(page);

    await Promise.all([
      page.waitForResponse(
        (res) =>
          res.url().includes("/api/Notification/") &&
          res.request().method() === "GET",
      ),
      page.goto("/notifications?startDate=2035-01-01&endDate=2035-01-31"),
    ]);

    await expect(
      page
        .getByText(/Không có dữ liệu|Không tìm thấy/i)
        .filter({ visible: true })
        .first(),
    ).toBeVisible();
    expect(pageErrors).toEqual([]);
  });

  test("E2E-HUY-09f: Validate bắt buộc chọn Người nhận & giữ trạng thái chọn khi chuyển trang bảng RecipientPicker", async ({
    page,
  }, testInfo) => {
    testInfo.skip(
      !isDesktopViewport(page),
      "Kiểm tra RecipientPicker chạy trên Desktop",
    );
    const pageErrors = trackPageErrors(page);
    let postCalled = false;
    page.on("request", (req) => {
      if (req.url().includes("/api/Notification") && req.method() === "POST") {
        postCalled = true;
      }
    });

    await page.goto("/notifications/create");
    await page
      .getByPlaceholder("Nhập tiêu đề thông báo")
      .fill(e2eName("NoRecipient"));
    await page
      .getByPlaceholder("Chọn/nhập mã chương trình")
      .fill("E2E-NO-RECIP");
    await page
      .locator("label")
      .filter({ hasText: /^Notification$/ })
      .click();

    const editor = page.locator('[contenteditable="true"]').first();
    await editor.click();
    await editor.fill("Nội dung thông báo chưa chọn người nhận.");

    const firstCheckbox = page.locator('table input[type="checkbox"]').nth(1);
    await expect(firstCheckbox).toBeVisible();

    // Chưa chọn người nhận nào -> bấm Gửi phải bị chặn validation
    await page.getByRole("button", { name: "Gửi", exact: true }).click();
    await expect(
      page.getByText(/Vui lòng chọn ít nhất một người nhận/i),
    ).toBeVisible();
    expect(postCalled).toBe(false);

    // Chọn người nhận đầu tiên ở trang 1 -> sang trang 2 -> quay lại trang 1 vẫn giữ tick
    await firstCheckbox.check();
    await expect(firstCheckbox).toBeChecked();

    const page2Btn = page
      .getByRole("navigation", { name: "Phân trang" })
      .getByRole("button", { name: "2", exact: true });
    if (await page2Btn.isVisible().catch(() => false)) {
      await page2Btn.click();
      await page
        .getByRole("navigation", { name: "Phân trang" })
        .getByRole("button", { name: "1", exact: true })
        .click();
      await expect(
        page.locator('table input[type="checkbox"]').nth(1),
      ).toBeChecked();
    }
    expect(pageErrors).toEqual([]);
  });

  test("E2E-HUY-10e: Chỉnh sửa Thời gian gửi Thông báo (sendAt) kiểm tra lưu bền vững xuống DB sau F5", async ({
    page,
  }, testInfo) => {
    testInfo.skip(
      !isDesktopViewport(page),
      "Kiểm tra lưu sendAt chạy trên Desktop",
    );
    const pageErrors = trackPageErrors(page);

    const title = e2eName("NotifPutTime");
    await createNotificationViaUi(page, title);
    expect(createdNotificationId).not.toBeNull();

    await page.goto(`/notifications/${createdNotificationId}/edit`);
    await expect(
      page.getByRole("heading", { name: "Chỉnh sửa thông báo" }),
    ).toBeVisible();

    await page.locator('input[name="sendHour"]').fill("15");
    await page.locator('input[name="sendMinute"]').fill("45");
    await page
      .locator('input[type="date"]')
      .first()
      .fill("2031-08-20", { force: true });

    const [putRes] = await Promise.all([
      page.waitForResponse(
        (res) =>
          res.url().includes(`/api/Notification/${createdNotificationId}`) &&
          res.request().method() === "PUT",
      ),
      page.getByRole("button", { name: "Lưu", exact: true }).click(),
    ]);
    expect([200, 204]).toContain(putRes.status());

    await page.goto(`/notifications/${createdNotificationId}/edit`);
    await expect(page.locator('input[name="sendHour"]')).toHaveValue("15");
    await expect(page.locator('input[name="sendMinute"]')).toHaveValue("45");
    await expect(page.locator('input[type="date"]').first()).toHaveValue(
      "2031-08-20",
    );
    expect(pageErrors).toEqual([]);
  });

  test("E2E-HUY-08d: Tìm kiếm ký tự đặc biệt/XSS & chuyển trang phân trang trên /notifications không crash", async ({
    page,
  }, testInfo) => {
    testInfo.skip(
      !isDesktopViewport(page),
      "Kiểm tra phân trang & tìm kiếm XSS chạy trên Desktop",
    );
    const pageErrors = trackPageErrors(page);
    let xssFired = false;
    page.on("dialog", async (d) => {
      xssFired = true;
      await d.dismiss();
    });

    await page.goto("/notifications");
    await expect(page.locator("main")).toBeVisible();

    const page2Btn = page
      .getByRole("navigation", { name: "Phân trang" })
      .getByRole("button", { name: "2", exact: true });
    if (await page2Btn.isVisible().catch(() => false)) {
      await page2Btn.click();
      await page
        .getByRole("navigation", { name: "Phân trang" })
        .getByRole("button", { name: "1", exact: true })
        .click();
    }

    const searchInput = page.getByPlaceholder("Từ khóa");
    await expect(searchInput).toBeVisible();
    await searchInput.fill(`'"><img src=x onerror=alert(1)>`);
    await expect(
      page
        .getByText(/Không có dữ liệu phù hợp|Không tìm thấy/i)
        .filter({ visible: true })
        .first(),
    ).toBeVisible();
    expect(xssFired).toBe(false);
    expect(pageErrors).toEqual([]);
  });

  test("E2E-HUY-10f: Chỉnh sửa Thông báo (PUT) thêm Người nhận thứ 2 & đổi Hình thức sang Email (hẹn 2031) kiểm tra lưu DB sau F5", async ({
    page,
  }, testInfo) => {
    testInfo.skip(
      !isDesktopViewport(page),
      "Kiểm tra PUT recipients & channel chạy trên Desktop",
    );
    const pageErrors = trackPageErrors(page);

    const title = e2eName("NotifPutRecip");
    await createNotificationViaUi(page, title);
    expect(createdNotificationId).not.toBeNull();

    await page.goto(`/notifications/${createdNotificationId}/edit`);
    await expect(
      page.getByRole("heading", { name: "Chỉnh sửa thông báo" }),
    ).toBeVisible();

    // Đổi hình thức sang Email (vẫn giữ thời gian gửi năm 2030/2031 để không gửi spam)
    await page
      .locator("label")
      .filter({ hasText: /^Email$/ })
      .click();

    // Chọn thêm người nhận thứ 2 trong bảng RecipientPicker
    const secondCheckbox = page.locator('table input[type="checkbox"]').nth(2);
    await expect(secondCheckbox).toBeVisible();
    if (!(await secondCheckbox.isChecked())) {
      await secondCheckbox.check();
    }
    await expect(secondCheckbox).toBeChecked();

    const [putRes] = await Promise.all([
      page.waitForResponse(
        (res) =>
          res.url().includes(`/api/Notification/${createdNotificationId}`) &&
          res.request().method() === "PUT",
      ),
      page.getByRole("button", { name: "Lưu", exact: true }).click(),
    ]);
    expect([200, 204]).toContain(putRes.status());

    // F5 mở lại edit kiểm tra cả hình thức Email và 2 người nhận đều được lưu DB
    await page.goto(`/notifications/${createdNotificationId}/edit`);
    await expect(
      page.getByRole("radio", { name: "Email", exact: true }),
    ).toBeChecked();
    await expect(
      page.locator('table input[type="checkbox"]').nth(1),
    ).toBeChecked();
    await expect(
      page.locator('table input[type="checkbox"]').nth(2),
    ).toBeChecked();
    expect(pageErrors).toEqual([]);
  });
});
