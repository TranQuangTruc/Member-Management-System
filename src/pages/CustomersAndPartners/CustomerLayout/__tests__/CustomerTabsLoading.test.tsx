import React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import Member from "../Member/Member";
import EnterpriseCustomer from "../EnterpriseCustomer/EnterpriseCustomer";
import IndividualCustomer from "../IndividualCustomer/IndividualCustomer";
import Partner from "../Partner/Partner";
import * as apiCommittee from "../../../../services/apiCommittee";
import * as apiEnterpriseCustomer from "../../../../services/apiEnterpriseCustomer";
import * as apiIndividualCustomer from "../../../../services/apiIndividualCustomer";
import * as apiPartner from "../../../../services/apiPartner";

const mockSetActions = jest.fn();
const mockNavigate = jest.fn();

jest.mock("react-router-dom", () => {
  const react = require("react");
  return {
    useNavigate: () => mockNavigate,
    useOutletContext: () => ({ setActions: mockSetActions }),
    useSearchParams: () => {
      const [params, setParams] = react.useState(new URLSearchParams());
      const updateParams = react.useCallback((updater: any) => {
        setParams((prev: URLSearchParams) =>
          typeof updater === "function" ? updater(prev) : new URLSearchParams(updater),
        );
      }, []);
      return [params, updateParams];
    },
  };
});

jest.mock("../../../../hooks/usePermission", () => ({
  usePermission: () => ({ hasPermission: () => true }),
}));

jest.mock("../../../../hooks/useCategoryOptions", () => ({
  useCategoryOptions: () => ({
    industries: [],
    fields: [],
    markets: [],
    targetCustomers: [],
    certificates: [],
    clubs: [],
    organizations: [],
    enterprises: [],
    loading: false,
  }),
}));

jest.mock("../../../../services/apiCommittee");
jest.mock("../../../../services/apiEnterpriseCustomer");
jest.mock("../../../../services/apiIndividualCustomer");
jest.mock("../../../../services/apiPartner");

const createAbortablePendingPromise = (signal?: AbortSignal) =>
  new Promise<never>((_resolve, reject) => {
    signal?.addEventListener(
      "abort",
      () => {
        const err = new Error("The user aborted a request.");
        err.name = "AbortError";
        reject(err);
      },
      { once: true },
    );
  });

describe("4 tabs Khách hàng & Đối tác - trạng thái Đang tải dữ liệu trong StrictMode", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test.each([
    [
      "Ban chấp hành (Member)",
      <Member />,
      apiCommittee.getListCommittee as jest.Mock,
      apiCommittee.getCountCommittee as jest.Mock,
    ],
    [
      "Khách hàng doanh nghiệp (EnterpriseCustomer)",
      <EnterpriseCustomer />,
      apiEnterpriseCustomer.getListEnterprise as jest.Mock,
      apiEnterpriseCustomer.getCountEnterprise as jest.Mock,
    ],
    [
      "Khách hàng cá nhân (IndividualCustomer)",
      <IndividualCustomer />,
      apiIndividualCustomer.getListIndividual as jest.Mock,
      apiIndividualCustomer.getCountIndividual as jest.Mock,
    ],
    [
      "Đối tác (Partner)",
      <Partner />,
      apiPartner.getListPartner as jest.Mock,
      apiPartner.getCountPartner as jest.Mock,
    ],
  ])("%s hiển thị 'Đang tải dữ liệu...", async (_label, ui, listSpy, countSpy) => {
    listSpy.mockImplementation(({ signal }: { signal?: AbortSignal }) =>
      createAbortablePendingPromise(signal),
    );
    countSpy.mockImplementation(({ signal }: { signal?: AbortSignal }) =>
      createAbortablePendingPromise(signal),
    );

    render(<React.StrictMode>{ui}</React.StrictMode>);

    await waitFor(() => {
      expect(listSpy).toHaveBeenCalledTimes(2);
    });

    expect(screen.getAllByText("Đang tải dữ liệu...").length).toBeGreaterThan(0);
    expect(screen.queryByText("Không có dữ liệu phù hợp")).not.toBeInTheDocument();
  });
});

