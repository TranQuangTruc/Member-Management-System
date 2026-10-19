import React, { useEffect, useMemo, useState } from "react";
import "./Member.css";
import { useNavigate, useOutletContext } from "react-router-dom";
import { MainContext } from "../../../layouts/MainScreen/MainScreen";
import ActionMenu from "../../../components/ActionMenu/ActionMenu";
import Filter from "../../../components/Filter/Filter";
import Pagination from "../../../components/Pagination/Pagination";
import Search from "../../../components/Search/Search";
import Status from "../../../components/Status/Status";
import Table, { type TableColumn } from "../../../components/Table/Table";
import {
  memberRecords,
  memberStatusMap,
  memberStatusOptions,
  type MemberRecord,
} from "../../../data/customer-member.mock";

const PAGE_SIZE = 6;

const columnWidth = (value: number) => `calc(${value}px * var(--s))`;
const normalizeSearch = (value: string) =>
  value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase();

const columns: TableColumn<MemberRecord>[] = [
  {
    key: "stt",
    title: "STT",
    width: columnWidth(58),
    align: "center",
    render: (_value, _record, index) => index + 1,
  },
  {
    key: "code",
    title: "Mã",
    dataIndex: "code",
    width: columnWidth(124),
    align: "center",
  },
  {
    key: "name",
    title: "Họ và tên",
    dataIndex: "name",
    width: columnWidth(186),
  },
  {
    key: "email",
    title: "Email",
    dataIndex: "email",
    width: columnWidth(208),
  },
  {
    key: "organisation",
    title: "Tên đơn vị",
    dataIndex: "organisation",
    width: columnWidth(283),
  },
  {
    key: "position",
    title: "Chức vụ",
    dataIndex: "position",
    width: columnWidth(229),
  },
  {
    key: "status",
    title: "Tình trạng hoạt động",
    width: columnWidth(190),
    render: (_value, record) => {
      const status = memberStatusMap[record.status];
      return <Status text={status.label} status={status.type} />;
    },
  },
  {
    key: "actions",
    title: "Hành động",
    width: columnWidth(158),
    align: "center",
    render: (_value, record) => (
      <ActionMenu
        items={[
          {
            key: "detail",
            label: "Xem chi tiết",
            path: `/customers/committee-members/${record.id}`,
          },
          {
            key: "edit",
            label: "Chỉnh sửa",
            path: `/customers/committee-members/${record.id}/edit`,
          },
          {
            key: "sponsor-history",
            label: "Lịch sử tài trợ",
            path: `/customers/committee-members/${record.id}/sponsor-history`,
          },
          {
            key: "fee-history",
            label: "Lịch sử đóng hội phí",
            path: `/customers/committee-members/${record.id}/fee-history`,
          },
        ]}
      />
    ),
  },
];

const Member = () => {
  const { setActions } = useOutletContext<MainContext>();
  const navigate = useNavigate();
  const [status, setStatus] = useState("Tất cả");
  const [keyword, setKeyword] = useState("");
  const [page, setPage] = useState(1);
  const [records, setRecords] = useState(memberRecords);

  const filteredMembers = useMemo(() => {
    const query = normalizeSearch(keyword);

    return records.filter((member) => {
      const statusMatches =
        status === "Tất cả" || memberStatusMap[member.status].label === status;
      const keywordMatches =
        !query ||
        [member.code, member.name, member.email, member.organisation, member.position]
          .join(" ")
          .normalize("NFD")
          .replace(/[\u0300-\u036f]/g, "")
          .toLocaleLowerCase()
          .includes(query);

      return statusMatches && keywordMatches;
    });
  }, [keyword, records, status]);

  useEffect(() => {
    const exportCsv = () => {
      const header = ["Mã", "Họ và tên", "Email", "Tên đơn vị", "Chức vụ", "Tình trạng hoạt động"];
      const rows = filteredMembers.map((member) => [
        member.code,
        member.name,
        member.email,
        member.organisation,
        member.position,
        memberStatusMap[member.status].label,
      ]);
      const csv = [header, ...rows]
        .map((row) => row.map((cell) => `"${cell.replaceAll('"', '""')}"`).join(","))
        .join("\r\n");
      const url = URL.createObjectURL(new Blob([`\uFEFF${csv}`], { type: "text/csv;charset=utf-8" }));
      const link = document.createElement("a");

      link.href = url;
      link.download = "danh-sach-khach-hang.csv";
      link.click();
      URL.revokeObjectURL(url);
    };

    const importCsv = async (file: File) => {
      const lines = (await file.text()).trim().split(/\r?\n/).slice(1);
      const imported = lines
        .map((line, index) => line.split(",").map((cell) => cell.trim().replace(/^"|"$/g, "")))
        .filter((row) => row.length >= 6 && row[0])
        .map((row, index) => ({
          id: `imported-${Date.now()}-${index}`,
          code: row[0],
          name: row[1],
          email: row[2],
          organisation: row[3],
          position: row[4],
          status: row[5] === "Ngưng hoạt động" ? ("inactive" as const) : ("active" as const),
        }));

      if (imported.length > 0) {
        setRecords(imported);
        setPage(1);
      }
    };

    const deleteFiltered = () => {
      if (filteredMembers.length === 0) return;
      if (!window.confirm("Bạn có chắc muốn xóa danh sách đang hiển thị không?")) return;

      const deletedIds = new Set(filteredMembers.map((member) => member.id));
      setRecords((current) => current.filter((member) => !deletedIds.has(member.id)));
      setPage(1);
    };

    setActions([
      {
        type: "add",
        onClick: () => navigate("/customers/committee-members/create"),
      },
      {
        type: "upload",
        onFileSelect: importCsv,
      },
      {
        type: "export",
        onClick: exportCsv,
      },
      {
        type: "delete",
        onClick: deleteFiltered,
      },
    ]);
    return () => setActions([]);
  }, [filteredMembers, navigate, setActions]);

  useEffect(() => setPage(1), [keyword, status]);

  const visibleMembers = filteredMembers.slice(
    (page - 1) * PAGE_SIZE,
    page * PAGE_SIZE,
  );

  return (
    <div className="member-page">
      <div className="member-card">
        <div className="member-filters">
          <Filter
            className="member-status-filter"
            label="Tình trạng hoạt động"
            filters={memberStatusOptions}
            value={status}
            onChange={setStatus}
          />
          <Search
            className="member-search"
            value={keyword}
            onChange={setKeyword}
            placeholder="Từ khóa"
          />
        </div>

        <Table
          className="member-table"
          columns={columns}
          data={visibleMembers}
          rowKey="id"
        />

        <Pagination
          className="member-pagination"
          total={filteredMembers.length}
          currentPage={page}
          pageSize={PAGE_SIZE}
          onChange={setPage}
        />
      </div>
    </div>
  );
};

export default Member;
