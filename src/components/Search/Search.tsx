import React from "react";
import "./Search.css";
import searchIcon from "../../assets/icons/fi_search.svg";
type SearchProps = {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
};
const Search: React.FC<SearchProps> = ({
  value,
  onChange,
  placeholder = "Từ khóa...",
  className = "",
}) => {
  return (
    <div className={`search ${className}`}>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="search_input"
      />
      <img src={searchIcon} alt="" className="search_icon" />
    </div>
  );
};
export default Search;
