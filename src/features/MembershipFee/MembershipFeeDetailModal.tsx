
import { useEffect, useState } from "react";
import Button from "../../components/Button/Button";
import Status from "../../components/Status/Status";
import Table from "../../components/Table/Table";
import type { TableColumn } from "../../components/Table/Table";
import { getUnpaidFeeYears } from "../../services/apiPayment";
import type { UnpaidFeeYear } from "../../types/typesMembershipFee";
import MembershipFeeDialog from "./MembershipFeeDialog";
import styles from "./MembershipFeeModal.module.css";

type MembershipFeeDetailModalProps = {
  open: boolean;
  loginCode: string | null;
  onClose: () => void;
};

type FeeDetail = {
  year: number;
  amount: number;
  status: "pending";
};

const formatAmount = (amount: number) =>
  `${amount.toLocaleString("vi-VN")}đ`;

const columns: TableColumn<FeeDetail>[] = [
  {
    key: "year",
    title: "Năm",
    dataIndex: "year",
    width: "25%",
  },
  {
    key: "amount",
    title: "Hội phí (VNĐ)",
    align: "right",
    width: "30%",
    render: (_, fee) => formatAmount(fee.amount),
  },
  {
    key: "status",
    title: "Trạng thái",
    align: "right",
    render: () => (
      <Status
        text="Chưa hoàn thành"
        status="warning"
        className={styles.feeStatus}
      />
    ),
  },
];

const MembershipFeeDetailModal = ({
  open,
  loginCode,
  onClose,
}: MembershipFeeDetailModalProps) => {
  const [fees, setFees] = useState<FeeDetail[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  // Lấy danh sách năm chưa đóng phí của thành viên.
  useEffect(() => {
    if (!open || !loginCode) return;

    let isActive = true;

    const fetchFeeDetails = async () => {
      setIsLoading(true);
      setError("");

      try {
        const data: UnpaidFeeYear[] =
          await getUnpaidFeeYears(loginCode);

        if (!isActive) return;

        setFees(
          data.map((fee) => ({
            year: fee.year,
            amount: fee.amountMoney,
            status: "pending",
          })),
        );
      } catch (error) {
        if (!isActive) return;

        setError(
          error instanceof Error
            ? error.message
            : "Không thể tải chi tiết hội phí.",
        );
      } finally {
        if (isActive) setIsLoading(false);
      }
    };

    fetchFeeDetails();

    return () => {
      isActive = false;
    };
  }, [open, loginCode]);

  return (
    <MembershipFeeDialog
      open={open && loginCode !== null}
      title="Chi tiết hội phí"
      variant="detail"
      onClose={onClose}
      footer={<Button text="Đóng" primary={false} onClick={onClose} />}
    >
      {isLoading ? (
        <p>Đang tải dữ liệu...</p>
      ) : error ? (
        <p>{error}</p>
      ) : (
        <Table
          columns={columns}
          data={fees}
          rowKey="year"
          className={styles.detailTable}
        />
      )}
    </MembershipFeeDialog>
  );
};

export default MembershipFeeDetailModal;
