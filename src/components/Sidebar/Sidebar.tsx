import { useEffect, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import "./Sidebar.css";
import Logo from '../../assets/images/Logo.svg'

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
  const [settingsOpen, setSettingsOpen] = useState<boolean>(true);
  useEffect(() => {
    if (isSettingPath) {
      setSettingsOpen(true);
    }
  }, [isSettingPath]);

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
            className={({ isActive }) =>
              `sidebar-link ${isActive ? "active" : ""}`
            }
          >
            {item.label}
          </NavLink>
        ))}
        <button
          type="button"
          className="sidebar-settings"
          onClick={() => setSettingsOpen((prev) => !prev)}
          aria-expanded={settingsOpen}
        >
          <span>Cài đặt</span>
          <span
            className={`settings-chevron ${settingsOpen ? "chevron-open" : ""}`}
          />
        </button>
        {settingsOpen && (
          <div className="sidebar-submenu">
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
