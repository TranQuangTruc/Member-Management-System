import "./TabNavigation.css";

interface Tab {
  label: string;
  value: string;
}

interface TabNavigationProps {
  tabs: Tab[];
  activeTab: string;
  onTabChange: (value: string) => void;
  className?: string;
}

const TabNavigation = ({
  tabs,
  activeTab,
  onTabChange,
  className,
}: TabNavigationProps) => {
  return (
    <div className={`tab-navigation ${className ?? ""}`}>

      <div className="tab-list">
        {tabs.map((tab) => {
          const isActive = tab.value === activeTab;

          return (
            <button
              key={tab.value}
              className={`tab-item ${
                isActive ? "active" : ""
              }`}
              onClick={() => onTabChange(tab.value)}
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