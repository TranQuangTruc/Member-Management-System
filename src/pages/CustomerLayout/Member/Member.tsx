import React, { useEffect, useMemo, useState } from "react";
import { useNavigate, useOutletContext } from "react-router-dom";

import "./Member.css";

import { MainContext } from "../../../layouts/MainScreen/MainScreen";
import ActionMenu from "../../../components/ActionMenu/ActionMenu";
import Filter from "../../../components/Filter/Filter";
import Pagination from "../../../components/Pagination/Pagination";
import Search from "../../../components/Search/Search";
import Status from "../../../components/Status/Status";
import Table, {
  type TableColumn,
} from "../../../components/Table/Table";

import {
  memberRecords,
  memberStatusMap,
  memberStatusOptions,
  replaceCommitteeMembers,
  removeCommitteeMembers,
  type MemberRecord,
} from "../../../data/committee.mock";

import { normalizeText } from "../../../utils/search";
import { parseCsv } from "../../../utils/parseCsvCustomer";

const pageSize = 6;

const columnWidth = (value: number) => `calc(${value}px * var(--s))`;

type MemberAction =
  | "detail"
  | "edit"
  | "sponsor-history"
  | "fee-history";

const Member = () => {
  const { setActions } = useOutletContext<MainContext>();
  const navigate = useNavigate();

  const [status, setStatus] = useState("Tất cả");
  const [keyword, setKeyword] = useState("");
  const [page, setPage] = useState(1);
  const [records, setRecords] = useState(memberRecords);

  const handleMemberAction = (
    action: string,
    member: MemberRecord,
  ) => {
    switch (action as MemberAction) {
      case "detail":
        navigate(`/customers/committee-members/${member.id}`);
        break;

      case "edit":
        navigate(`/customers/committee-members/${member.id}/edit`);
        break;

      case "sponsor-history":
        navigate(
          `/customers/committee-members/${member.id}/sponsor-history`,
        );
        break;

      case "fee-history":
        navigate(
          `/customers/committee-members/${member.id}/fee-history`,
        );
        break;

      default:
        break;
    }
  };

  const filteredMembers = useMemo(() => {
    const query = normalizeText(keyword);

    return records.filter((member) => {
      const statusMatches =
        status === "Tất cả" ||
        memberStatusMap[member.status].label === status;

      const keywordMatches =
        !query ||
        normalizeText(
          [
            member.code,
            member.name,
            member.email,
            member.organisation,
            member.position,
          ].join(" "),
        ).includes(query);

      return statusMatches && keywordMatches;
    });
  }, [keyword, records, status]);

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
    },
    {
      key: "email",
      title: "Email",
      dataIndex: "email",
    },
    {
      key: "organisation",
      title: "Tên đơn vị",
      dataIndex: "organisation",
    },
    {
      key: "position",
      title: "Chức vụ",
      dataIndex: "position",
    },
    {
      key: "status",
      title: "Tình trạng hoạt động",
      width: columnWidth(190),
      render: (_value, record) => {
        const memberStatus = memberStatusMap[record.status];

        return (
          <Status
            text={memberStatus.label}
            status={memberStatus.type}
          />
        );
      },
    },
    {
      key: "actions",
      title: "Hành động",
      width: columnWidth(158),
      align: "center",
      render: (_value, record) => (
        <div className="member-action-cell">
          <ActionMenu
            variant="secondary"
            items={[
              {
                key: "detail",
                label: "Chi tiết",
              },
              {
                key: "edit",
                label: "Chỉnh sửa",
              },
              {
                key: "sponsor-history",
                label: "Lịch sử tài trợ",
              },
              {
                key: "fee-history",
                label: "Lịch sử đóng hội phí",
              },
            ]}
            onSelect={(action) =>
              handleMemberAction(action, record)
            }
          />
        </div>
      ),
    },
  ];

  useEffect(() => {
    const exportCsv = () => {
      const header = [
        "Mã",
        "Họ và tên",
        "Email",
        "Tên đơn vị",
        "Chức vụ",
        "Tình trạng hoạt động",
      ];

      const rows = filteredMembers.map((member) => [
        member.code,
        member.name,
        member.email,
        member.organisation,
        member.position,
        memberStatusMap[member.status].label,
      ]);

      const csv = [header, ...rows]
        .map((row) =>
          row
            .map((cell) => `"${cell.replaceAll('"', '""')}"`)
            .join(","),
        )
        .join("\r\n");

      const url = URL.createObjectURL(
        new Blob([`\uFEFF${csv}`], {
          type: "text/csv;charset=utf-8",
        }),
      );

      const link = document.createElement("a");
      link.href = url;
      link.download = "danh-sach-khach-hang.csv";
      link.click();

      URL.revokeObjectURL(url);
    };

    const importCsv = async (file: File) => {
      const isCsv =
        /\.csv$/i.test(file.name) &&
        (!file.type ||
          file.type === "text/csv" ||
          file.type === "application/vnd.ms-excel");

      if (!isCsv) {
        window.alert("Vui lòng chọn file CSV hợp lệ.");
        return;
      }

      const [, ...rows] = parseCsv(await file.text());

      const imported = rows
        .filter((row) => row.length >= 6 && row[0])
        .map((row, index) => ({
          id: `imported-${Date.now()}-${index}`,
          code: row[0],
          name: row[1],
          email: row[2],
          organisation: row[3],
          position: row[4],
          status:
            row[5] === "Ngưng hoạt động"
              ? ("inactive" as const)
              : ("active" as const),
        }));

      if (imported.length > 0) {
        replaceCommitteeMembers(imported);
        setRecords([...memberRecords]);
        setPage(1);
      }
    };

    const deleteFiltered = () => {
      if (filteredMembers.length === 0) return;

      const confirmed = window.confirm(
        "Bạn có chắc muốn xóa danh sách đang hiển thị không?",
      );

      if (!confirmed) return;

      const deletedIds = new Set(
        filteredMembers.map((member) => member.id),
      );

      removeCommitteeMembers(deletedIds);
      setRecords([...memberRecords]);
      setPage(1);
    };

    setActions([
      {
        type: "add",
        onClick: () =>
          navigate("/customers/committee-members/create"),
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

  useEffect(() => {
    setPage(1);
  }, [keyword, status]);

  const visibleMembers = filteredMembers.slice(
    (page - 1) * pageSize,
    page * pageSize,
  );

  return (
    <div className="member-page">
      <div className="member-card">
        <div className="frame member-main">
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
        </div>

        <div className="member-pagination-area">
          <Pagination
            className="member-pagination"
            total={filteredMembers.length}
            currentPage={page}
            pageSize={pageSize}
            onChange={setPage}
          />
        </div>
      </div>
    </div>
  );
};

export default Member;