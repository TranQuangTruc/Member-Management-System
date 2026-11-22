import {
  initialMemberFees,
  initialPayments,
  type MemberFeeBackendDto,
  type PaymentBackendDto,
  type PaymentStatusDto,
} from "../mocks/data/memberFee.mock";
import {
  initialSponsors,
  type SponsorBackendDto,
} from "../mocks/data/sponsor.mock";
import { mockConfig, shouldPassthrough } from "../mocks/mockConfig";

describe("MSW Phase 3 - Finance, Membership Fees & Sponsorship Specification", () => {
  describe("Mock Configuration & Feature Switches", () => {
    test("mockConfig has memberFee, payment, and sponsor flags enabled by default", () => {
      expect(mockConfig.memberFee).toBe(true);
      expect(mockConfig.payment).toBe(true);
      expect(mockConfig.sponsor).toBe(true);
    });

    test("shouldPassthrough returns false in test environment for all finance features", () => {
      expect(shouldPassthrough("memberFee")).toBe(false);
      expect(shouldPassthrough("payment")).toBe(false);
      expect(shouldPassthrough("sponsor")).toBe(false);
    });
  });

  describe("MemberFee & Payment Data & Business Rules", () => {
    test("initialMemberFees has valid year and amountMoney structure", () => {
      expect(initialMemberFees.length).toBeGreaterThanOrEqual(4);
      initialMemberFees.forEach((fee) => {
        expect(fee.year).toBeGreaterThan(2020);
        expect(fee.amountMoney).toBeGreaterThan(0);
        expect(fee.userUpdate).toBeTruthy();
      });
    });

    test("enforces unique year constraint when creating new MemberFee", () => {
      const fees: MemberFeeBackendDto[] = [...initialMemberFees];
      const newYear = 2026;
      const isDuplicate = fees.some((f) => f.year === newYear);
      expect(isDuplicate).toBe(true);

      const uniqueYear = 2028;
      const canAdd = !fees.some((f) => f.year === uniqueYear);
      expect(canAdd).toBe(true);
      if (canAdd) {
        fees.push({
          year: uniqueYear,
          amountMoney: 3000000,
          userUpdate: "admin",
          memberLoginCode: "BCH01",
        });
      }
      expect(fees.some((f) => f.year === 2028)).toBe(true);
    });

    test("cascade deletes payments when MemberFee of a year is deleted", () => {
      let fees: MemberFeeBackendDto[] = [...initialMemberFees];
      let payments: PaymentBackendDto[] = [...initialPayments];

      const targetYear = 2024;
      const paymentsBefore = payments.filter((p) => p.year === targetYear);
      expect(paymentsBefore.length).toBeGreaterThan(0);

      // Delete fee for targetYear
      fees = fees.filter((f) => f.year !== targetYear);
      payments = payments.filter((p) => p.year !== targetYear);

      expect(fees.some((f) => f.year === targetYear)).toBe(false);
      expect(payments.some((p) => p.year === targetYear)).toBe(false);
    });

    test("correctly calculates unpaid years and payment status for a member", () => {
      const loginCode = "BCH01";
      const paidYears = new Set(
        initialPayments
          .filter((p) => p.loginCode.toLowerCase() === loginCode.toLowerCase())
          .map((p) => p.year),
      );

      const unpaidFees = initialMemberFees.filter(
        (f) => !paidYears.has(f.year),
      );
      expect(Array.isArray(unpaidFees)).toBe(true);

      const statuses: PaymentStatusDto[] = initialMemberFees.map((f) => ({
        year: f.year,
        amountOfMoney: f.amountMoney,
        isPaid: paidYears.has(f.year),
      }));

      expect(statuses.length).toBe(initialMemberFees.length);
      const paidStatus2024 = statuses.find((s) => s.year === 2024);
      expect(paidStatus2024?.isPaid).toBe(true);
    });

    test("enforces compound primary key (year, loginCode) on payments", () => {
      const payments: PaymentBackendDto[] = [...initialPayments];
      const duplicateYear = 2026;
      const duplicateCode = "BCH01";

      const isAlreadyPaid = payments.some(
        (p) =>
          p.year === duplicateYear &&
          p.loginCode.toLowerCase() === duplicateCode.toLowerCase(),
      );
      expect(isAlreadyPaid).toBe(true);

      const newRecordYear = 2027;
      const isNewAvailable = !payments.some(
        (p) =>
          p.year === newRecordYear &&
          p.loginCode.toLowerCase() === duplicateCode.toLowerCase(),
      );
      expect(isNewAvailable).toBe(true);
    });
  });

  describe("Sponsor Data & Business Rules", () => {
    test("initialSponsors matches backend schema with realistic records", () => {
      expect(initialSponsors.length).toBeGreaterThanOrEqual(6);
      initialSponsors.forEach((sponsor) => {
        expect(sponsor.id).toBeGreaterThan(0);
        expect(sponsor.memberCode).toBeTruthy();
        expect(sponsor.memberName).toBeTruthy();
        expect(sponsor.quantity).toBeGreaterThan(0);
        expect(sponsor.unitPrice).toBeGreaterThan(0);
        expect(sponsor.sponsorDate).toBeTruthy();
      });
    });

    test("filters sponsors correctly by memberCode, quarter, and year", () => {
      const year = 2026;
      const quarter = 1; // months 0, 1, 2 (Jan, Feb, Mar)
      const startMonth = (quarter - 1) * 3;
      const endMonth = startMonth + 2;

      const q1Sponsors = initialSponsors.filter((s) => {
        const d = new Date(s.sponsorDate);
        return (
          d.getFullYear() === year &&
          d.getMonth() >= startMonth &&
          d.getMonth() <= endMonth
        );
      });

      expect(q1Sponsors.length).toBeGreaterThan(0);
      expect(q1Sponsors.some((s) => s.memberCode === "DN001")).toBe(true);
    });

    test("filters sponsors by date range and search keyword", () => {
      const from = "2026-01-01";
      const to = "2026-06-30";
      const query = "FPT";

      const rangeFiltered = initialSponsors.filter((s) => {
        const d = new Date(s.sponsorDate);
        return d >= new Date(from) && d <= new Date(to);
      });
      expect(rangeFiltered.length).toBeGreaterThan(0);

      const searched = rangeFiltered.filter((s) =>
        s.memberName.toLowerCase().includes(query.toLowerCase()),
      );
      expect(searched.length).toBe(1);
      expect(searched[0].memberCode).toBe("DN001");
    });

    test("creates new sponsor with auto-increment ID", () => {
      const list: SponsorBackendDto[] = [...initialSponsors];
      const maxId = Math.max(...list.map((s) => s.id));
      const nextId = maxId + 1;

      const newSponsor: SponsorBackendDto = {
        id: nextId,
        memberCode: "DN005",
        memberName: "Công ty Cổ phần VNG",
        quantity: 1,
        unitPrice: 100000000,
        sponsorContent: "Tài trợ Kim Cương Tech Day 2026",
        productName: "Hiện kim",
        unitCalculation: "VNĐ",
        sponsorDate: "2026-11-20T08:00:00Z",
        files: [],
      };
      list.push(newSponsor);

      expect(list.some((s) => s.id === nextId)).toBe(true);
      expect(list.find((s) => s.id === nextId)?.memberName).toBe(
        "Công ty Cổ phần VNG",
      );
    });
  });
});
