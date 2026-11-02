import { useEffect, useState } from "react";
import { useLocation, useParams } from "react-router-dom";
import CustomerNotFound from "../../../features/Customers/CustomerNotFound/CustomerNotFound";
import IndividualForm from "./IndividualForm";
import { getIndividualCustomer } from "../../../services/individualCustomerApi";
import { IndividualFormValues } from "../../../types/typesCustomer";

// Trang xem chi tiết khách hàng cá nhân theo loginCode trên URL; không có dữ liệu thì hiện màn hình không tìm thấy.
const IndividualDetail = () => {
  const { loginCode } = useParams<{ loginCode: string }>();
  const location = useLocation();
  const [customer, setCustomer] = useState<IndividualFormValues | null>(
    location.state?.customer ?? null
  );

  useEffect(() => {
    if (location.state?.customer) return;
    const handleDetail = async () => {
      try {
        if (loginCode) {
          const data = await getIndividualCustomer(loginCode);
          if (!data) {
            return;
          }
          setCustomer(data);
        }
      } catch (err) {
        console.log(err);
      }
    };
    handleDetail();
  }, [loginCode, location.state]);

  if (!customer) return <CustomerNotFound />;
  return (
    <IndividualForm
      key={loginCode}
      mode="view"
      initialValues={customer}
    />
  );
};

export default IndividualDetail;
