import { Link, useLocation } from "react-router-dom";
import ChevronRight from "../../assets/icons/fi_chevron-right.svg";
import "./Breadcrumb.css";

interface BreadcrumbProps {
  className?: string;
}

const Breadcrumb = ({ className }: BreadcrumbProps) => {
  const location = useLocation();

  // Lấy danh sách các path từ URL
  const paths = location.pathname.split("/").filter((path) => path);

  // Ánh xạ đường dẫn sang tên hiển thị Tiếng Việt
  const breadcrumbNameMap: Record<string, string> = {
    customers: "Khách hàng và đối tác",
    business: "Khách hàng doanh nghiệp",
    create: "Thêm mới",
    profile: "Thông tin cơ bản",
  };

  return (
    <div className={`breadcrumb${className ? ` ${className}` : ""}`}>
      {location.pathname === "/profile" && (
        <div className="breadcrumb-item">
          <Link to="/" className="breadcrumb-link">
            Trang chủ
          </Link>

          <img src={ChevronRight} alt="" className="breadcrumb-icon" />
        </div>
      )}
      {paths.map((path, index) => {
        const route = "/" + paths.slice(0, index + 1).join("/");
        const isLast = index === paths.length - 1;

        return (
          <div key={route} className="breadcrumb-item">
            {/* Mọi cấp từ cấp thứ 2 trở đi mới hiển thị Icon ngăn cách */}
            {index > 0 && (
              <img
                src={ChevronRight}
                alt="chevron-right"
                className="breadcrumb-icon"
              />
            )}

            {/* Tab hiện tại (cấp cuối) hiển thị màu cam bold, các tab trước là link */}
            {isLast ? (
              <span className="breadcrumb-current">
                {breadcrumbNameMap[path] || path}
              </span>
            ) : (
              <Link to={route} className="breadcrumb-link">
                {breadcrumbNameMap[path] || path}
              </Link>
            )}
          </div>
        );
      })}
    </div>
  );
};

export default Breadcrumb;
