import { Outlet, useOutletContext } from "react-router-dom";
import TabNavigation from "../../components/TabNavigation/TabNavigation";
import { MainContext } from "../../layouts/MainScreen/MainScreen";

const customerTabs = [
  { label: "Ban chấp hành", path: "/customers" },
  { label: "Khách hàng doanh nghiệp", path: "/customers/enterprise" },
  { label: "Khách hàng cá nhân", path: "/customers/individual" },
  { label: "Đối tác", path: "/customers/partners" },
];

function CustomerLayout() {
  const context = useOutletContext<MainContext>();
  return (
    <div className="content">
      <h1 className="h1">Danh sách khách hàng</h1>
      <TabNavigation tabs={customerTabs} />
      <Outlet context={context} />
    </div>
  );
}

export default CustomerLayout;
