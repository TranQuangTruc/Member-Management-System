import { useEffect, useState } from "react";
import { useLocation, useParams } from "react-router-dom";
import CustomerNotFound from "../../../features/Customers/CustomerNotFound/CustomerNotFound";
import IndividualForm from "./IndividualForm";
import { getIndividualCustomer } from "../../../services/apiIndividualCustomer";
import { IndividualFormState } from "../../../types/typesCustomer";
import { isAbortError } from "../../../services/apiHelper";
import { toast } from "../../../utils/toast";

// Trang xem chi tiết khách hàng cá nhân theo loginCode trên URL; không có dữ liệu thì hiện màn hình không tìm thấy.
const IndividualDetail = () => {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const [customer, setCustomer] = useState<IndividualFormState | null>(
    location.state?.customer ?? null,
  );

  useEffect(() => {
    if (location.state?.customer) return;
    const handleDetail = async () => {
      try {
        if (id) {
          const data = await getIndividualCustomer(id);
          if (!data) {
            return;
          }
          setCustomer(data);
        }
      } catch (err) {
        if (isAbortError(err)) return;
        console.log(err);
        toast.error(
          err instanceof Error
            ? err.message
            : "Không thể tải thông tin khách hàng cá nhân.",
        );
      }
    };
    handleDetail();
  }, [id, location.state]);

  if (!customer) return <CustomerNotFound />;
  return <IndividualForm key={id} mode="view" initialValues={customer} />;
};

export default IndividualDetail;
