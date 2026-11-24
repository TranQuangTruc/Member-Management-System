import Status from "../../components/Status/Status";
import {
  fieldOptions,
  marketOptions,
  industryOptions,
} from "../../constants/options";
import type { ClubRecord } from "../../types/typesClub";
import { clubLabel } from "../../utils/club";
import { withAllOption } from "../../utils/optionsCustomer";
import { usePermission } from "../../hooks/usePermission";
import { toast } from "../../utils/toast";
import ClubList from "./ClubList";
import { useClubs } from "./useClubs";
import styles from "./Club.module.css";

const csvHeaders = [
  "Mã câu lạc bộ",
  "Tên câu lạc bộ",
  "Ngành",
  "Lĩnh vực",
  "Thị trường",
  "Tình trạng hoạt động",
];
// Tìm kiếm và phân trang trên toàn bộ danh sách Club do backend trả về.
const Club = () => {
  const { hasPermission } = usePermission();
  const { clubs, loading, error } = useClubs(hasPermission("2.1"));
  return (
    <ClubList
      title="Danh sách câu lạc bộ"
      records={clubs}
      loading={loading}
      error={error}
      columns={[
        { key: "nameVi", title: "Tên câu lạc bộ", dataIndex: "nameVi" },
        {
          key: "field",
          title: "Lĩnh vực",
          render: (_value, club) => clubLabel(fieldOptions, club.field),
        },
        {
          key: "market",
          title: "Thị trường",
          width: "max(128px, calc(160px * var(--s)))",
          render: (_value, club) => clubLabel(marketOptions, club.market),
        },
        {
          key: "members",
          title: "Số lượng thành viên",
          width: "max(152px, calc(190px * var(--s)))",
          align: "center",
          render: (_value, club) => club.memberCount ?? "--",
        },
        {
          key: "isActive",
          title: "Tình trạng hoạt động",
          width: "max(152px, calc(190px * var(--s)))",
          render: (_value, club) => (
            <Status
              text={club.isActive ? "Đang hoạt động" : "Ngưng hoạt động"}
              status={club.isActive ? "success" : "error"}
            />
          ),
        },
      ]}
      getFields={(club: ClubRecord) => [
        club.code,
        club.nameVi,
        clubLabel(fieldOptions, club.field),
        clubLabel(marketOptions, club.market),
        club.memberCount ?? undefined,
        club.isActive ? "Đang hoạt động" : "Ngưng hoạt động",
      ]}
      filters={[
        {
          key: "field",
          label: "Lĩnh vực",
          options: withAllOption(fieldOptions),
          matches: (club, value) => club.field === value,
        },
        {
          key: "market",
          label: "Thị trường",
          options: withAllOption(marketOptions),
          matches: (club, value) => club.market === value,
        },
      ]}
      menu={(club) => [
        {
          key: "detail",
          label: "Chi tiết câu lạc bộ",
          path: `/clubs/${encodeURIComponent(club.id)}`,
        },
        {
          key: "committee",
          label: "Ban điều hành",
          path: `/clubs/${encodeURIComponent(club.id)}/committee`,
        },
        {
          key: "customers",
          label: "Danh sách khách hàng",
          path: `/clubs/${encodeURIComponent(club.id)}/customers/enterprise`,
        },
        ...(hasPermission("2.2")
          ? [{ key: "delete", label: "Xóa", danger: true }]
          : []),
      ]}
      addPath="/clubs/new"
      canCreate={hasPermission("2.5")}
      canExport={hasPermission("2.1")}
      deleteMessage="Bạn có muốn xóa câu lạc bộ này?"
      onDelete={() => {
        if (hasPermission("2.2")) toast.info("Chức năng xóa câu lạc bộ chưa có API.");
      }}
      csvHeaders={csvHeaders}
      csvRow={(club) => [
        club.code,
        club.nameVi,
        clubLabel(industryOptions, club.industry),
        clubLabel(fieldOptions, club.field),
        clubLabel(marketOptions, club.market),
        club.isActive ? "Đang hoạt động" : "Ngưng hoạt động",
      ]}
      tableClass={styles["club-table"]}
    />
  );
};
export default Club;
