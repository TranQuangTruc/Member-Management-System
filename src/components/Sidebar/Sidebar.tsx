import { useEffect, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import "./Sidebar.css";
import Logo from "../../assets/images/Logo.svg";
import Down from "../../assets/icons/Down.svg";

const menuItems = [
  { label: "Trang chủ", path: "/" },
  { label: "Câu lạc bộ", path: "/clubs" },
  { label: "Khách hàng & Đối tác", path: "/customers" },
  { label: "Hoạt động", path: "/activities" },
  { label: "Hội phí", path: "/membership-fees" },
  { label: "Tài trợ", path: "/sponsors" },
  { label: "Thông báo", path: "/notifications" },
  { label: "Lịch", path: "/calendar" },
];

const settingItems = [
  { label: "Hạng thành viên", path: "/settings/membership-levels" },
  { label: "Quản lý người dùng", path: "/settings/users" },
  { label: "Danh mục", path: "/settings/categories" },
];

const Sidebar = () => {
  const location = useLocation();
  const isSettingPath = location.pathname.startsWith("/settings");

  // Mặc định ẩn menu con khi mới tải trang
  const [settingsOpen, setSettingsOpen] = useState<boolean>(false);

  // Nút Cài đặt chưa active khi mới tải trang
  const [settingsActive, setSettingsActive] = useState<boolean>(false);

  // Đồng bộ trạng thái khi chuyển trang
  useEffect(() => {
    if (isSettingPath) {
      setSettingsOpen(true);
      setSettingsActive(true);
    } else {
      setSettingsOpen(false);
      setSettingsActive(false);
    }
  }, [isSettingPath, location.pathname]);

  // Nhấn vào một mục menu chính thì đóng và bỏ active Cài đặt
  const handleMainMenuClick = () => {
    setSettingsOpen(false);
    setSettingsActive(false);
  };

  // Nhấn Cài đặt thì bật/tắt menu và trạng thái active
  const handleSettingsClick = () => {
    if (settingsActive) {
      setSettingsActive(false);
      setSettingsOpen(false);
    } else {
      setSettingsActive(true);
      setSettingsOpen(true);
    }
  };
  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <img src={Logo} alt="AITA Software" />
      </div>
      <nav className="sidebar-nav">
        {menuItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === "/"}
            onClick={handleMainMenuClick}
            className={({ isActive }) =>
              `sidebar-link ${isActive && !settingsActive ? "active" : ""}`
            }
          >
            {item.label}
          </NavLink>
        ))}
        <button
          type="button"
          className={`sidebar-settings ${settingsActive ? "active" : ""}`}
          onClick={handleSettingsClick}
          aria-expanded={settingsOpen}
        >
          <span>Cài đặt</span>
          <img
            src={Down}
            className={`settings-chevron ${settingsOpen ? "chevron-open" : ""}`}
            alt=""
          />
        </button>
        {settingsOpen && (
          <div className="sidebar-nav">
            {settingItems.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `sidebar-sublink ${isActive ? "active" : ""}`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </div>
        )}
      </nav>
      <div className="sidebar-copyright">Copyright © 2020 Aita Software</div>
    </aside>
  );
};

export default Sidebar;
