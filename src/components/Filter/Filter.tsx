import React from "react";
import "./Filter.css";
import Down from "../../assets/icons/Down.svg";

interface FilterProps {
  filters: string[];
  value: string;
  onChange: (value: string) => void;
  label?: string;
  className?: string;
}

const Filter: React.FC<FilterProps> = ({
  filters,
  value,
  onChange,
  label,
  className = "",
}) => {
  return (
    <div className={`filter-wrapper ${className}`}>
      {label && <label className="filter-label">{label}</label>}
      <div className="filter-select-wrapper">
        <select
          className="filter-select"
          value={value}
          onChange={(e) => onChange(e.target.value)}
        >
          {filters.map((filter) => (
            <option key={filter} value={filter}>
              {filter}
            </option>
          ))}
        </select>
        <img src={Down} className="filter-icon" alt="down" />
      </div>
    </div>
  );
};

export default Filter;