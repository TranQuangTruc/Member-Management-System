import { useEffect, useState } from "react";
import { useLocation, useParams } from "react-router-dom";
import CustomerNotFound from "../../../features/Customers/CustomerNotFound/CustomerNotFound";
import EnterpriseForm from "./EnterpriseForm";
import { getEnterpriseCustomer } from "../../../services/enterpriseCustomerApi";
import { EnterpriseFormValues } from "../../../types/typesCustomer";

// Trang xem chi tiết khách hàng theo loginCode trên URL; không có dữ liệu thì hiện màn hình không tìm thấy.
const EnterpriseDetail = () => {
  const { loginCode } = useParams<{ loginCode: string }>();
  const location = useLocation();
  const [customer, setCustomer] = useState<EnterpriseFormValues | null>(
    location.state?.customer ?? null
  );

  useEffect(() => {
    if (location.state?.customer) return;
    const handleDetail = async () => {
      try {
        if (loginCode) {
          const data = await getEnterpriseCustomer(loginCode);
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
    <EnterpriseForm
      key={loginCode}
      mode="view"
      initialValues={customer}
    />
  );
};

export default EnterpriseDetail;
