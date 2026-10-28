import TabNavigation from "../../components/TabNavigation/TabNavigation";
import { Outlet, useLocation, useOutletContext } from "react-router-dom";
import { MainContext } from "../../layouts/MainScreen/MainScreen";

const categorieTabs = [
  { label: "Ngành", path: "/1" },
  { label: "Lĩnh vực", path: "/2" },
  { label: "Thị trường", path: "/3" },
  {
    label: "Khách hàng mục tiêu",
    path: "/4",
    title: "Danh sách nhóm khách hàng mục tiêu",
  },
  { label: "Chứng chỉ", path: "/5" },
  { label: "Tổ chức", path: "/6" },
  { label: "Doanh nghiệp", path: "/7" },
];

const Categorie = () => {
  const context = useOutletContext<MainContext>();
  const location = useLocation();
  const activeTab = categorieTabs.find((tab) => tab.path === location.pathname);
  const title =
    activeTab?.title ??
    `Danh sách ${activeTab?.label ?? categorieTabs[0].label}`;
  return (
    <div className="content">
      <h1 className="h1">{title}</h1>
      <TabNavigation tabs={categorieTabs} />
      <Outlet context={context} />
    </div>
  );
};

export default Categorie;
