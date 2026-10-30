import { useEffect, useState } from "react";
import { useLocation, useParams } from "react-router-dom";
import CustomerNotFound from "../../../features/Customers/CustomerNotFound/CustomerNotFound";
import EnterpriseForm from "./EnterpriseForm";
import { getEnterpriseCustomer } from "../../../services/enterpriseCustomerApi";
import { EnterpriseFormValues } from "../../../types/typesCustomer";

// Trang xem chi tiết khách hàng theo id trên URL; không có dữ liệu thì hiện màn hình không tìm thấy.
const EnterpriseDetail = () => {
  const { id } = useParams();
  const location = useLocation();
  const [customer, setCustomer] = useState<EnterpriseFormValues | null>(
    location.state?.customer ?? null
  );
  // console.log(customer);
  useEffect(() => {
    if (location.state?.customer) return;
    const handleDetail = async () => {
      try {
        if (id) {
          const data = await getEnterpriseCustomer(id);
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
  }, [id, location.state]);
  if (!customer) return <CustomerNotFound />;
  return (
    <EnterpriseForm key={id} mode="view" id={id} initialValues={customer} />
  );
};

export default EnterpriseDetail;
