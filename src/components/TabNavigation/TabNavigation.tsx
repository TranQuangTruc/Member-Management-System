import { useLocation, useNavigate } from "react-router-dom";
import "./TabNavigation.css";

interface Tab {
  label: string;
  value: string;
}

interface TabNavigationProps {
  tabs: Tab[];
  basePath: string;
  className?: string;
}

const TabNavigation = ({
  tabs,
  basePath,
  className,
}: TabNavigationProps) => {
  const navigate = useNavigate();
  const location = useLocation();

  const currentTab = location.pathname
    .split("/")
    .filter(Boolean)
    .pop();

  return (
    <div className={`tab-navigation ${className ?? ""}`}>
      <div className="tab-list">
        {tabs.map((tab) => {
          const isActive = tab.value === currentTab;

          return (
            <button
              key={tab.value}
              className={`tab-item ${isActive ? "active" : ""}`}
              onClick={() => navigate(`${basePath}/${tab.value}`)}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <div className="tab-line" />
    </div>
  );
};

export default TabNavigation;