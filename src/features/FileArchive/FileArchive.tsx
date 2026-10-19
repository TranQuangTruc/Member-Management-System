import React, { useEffect, useMemo, useRef, useState } from "react";
import Table, { TableColumn } from "../../components/Table/Table";
import Search from "../../components/Search/Search";
import Select from "../../components/Select/Select";
import ConfirmModal from "../../components/ConfirmModal/ConfirmModal";
import ActionButton from "../../components/ActionButton/ActionButton";
import addIcon from "../../assets/icons/u_plus.svg";
import "./FileArchive.css";

type ArchiveFile = {
  id: number;
  name: string;
  format: string;
  url?: string;
};

const sampleFiles: ArchiveFile[] = [
  { id: 1, name: "Hồ sơ đăng ký", format: ".docx" },
  { id: 2, name: "Quy chế Khách hàng", format: ".docx" },
  { id: 3, name: "Quy chế hoạt động", format: ".pdf" },
];

const formatOptions = [
  { label: "Tất cả", value: "all" },
  { label: ".docx", value: ".docx" },
  { label: ".xlsx", value: ".xlsx" },
  { label: ".pdf", value: ".pdf" },
];

const FileArchive: React.FC = () => {
  const [files, setFiles] = useState<ArchiveFile[]>(sampleFiles);
  const [keyword, setKeyword] = useState("");
  const [format, setFormat] = useState("all");

  const [deleteFile, setDeleteFile] = useState<ArchiveFile | null>(null);

  const fileUrls = useRef<string[]>([]);

  useEffect(() => {
    return () => {
      fileUrls.current.forEach((url) => {
        URL.revokeObjectURL(url);
      });
    };
  }, []);

  // LỌC DỮ LIỆU
  const filteredFiles = useMemo(() => {
    return files.filter((file) => {
      const matchKeyword = file.name
        .toLowerCase()
        .includes(keyword.trim().toLowerCase());

      const matchFormat = format === "all" || file.format === format;

      return matchKeyword && matchFormat;
    });
  }, [files, keyword, format]);

  // THÊM FILE
  const handleAddFile = (file: File) => {
    const dotIndex = file.name.lastIndexOf(".");
    const hasExtension = dotIndex > 0;

    const url = URL.createObjectURL(file);
    fileUrls.current.push(url);

    const newFile: ArchiveFile = {
      id: Date.now() + Math.random(),
      name: hasExtension ? file.name.slice(0, dotIndex) : file.name,
      format: hasExtension ? file.name.slice(dotIndex).toLowerCase() : "",
      url,
    };

    setFiles((prev) => [...prev, newFile]);
  };

  // TẢI FILE
  const handleDownload = (file: ArchiveFile) => {
    if (!file.url) {
      alert("File mẫu chưa có đường dẫn tải xuống.");
      return;
    }

    const link = document.createElement("a");
    link.href = file.url;
    link.download = `${file.name}${file.format}`;
    link.click();
  };

  // XÁC NHẬN XÓA
  const handleConfirmDelete = () => {
    if (!deleteFile) return;

    setFiles((prev) => prev.filter((file) => file.id !== deleteFile.id));

    setDeleteFile(null);
  };

  // CỘT TABLE
  const columns: TableColumn<ArchiveFile>[] = [
    {
      key: "stt",
      title: "STT",
      width: "8%",
      align: "center",
      render: (_, __, index) => index + 1,
    },
    {
      key: "name",
      title: "Tên file",
      dataIndex: "name",
      width: "42%",
    },
    {
      key: "format",
      title: "Định dạng",
      dataIndex: "format",
      width: "25%",
    },
    {
      key: "action",
      title: "Hành động",
      width: "25%",
      render: (_, record) => (
        <div className="file-archive__actions">
          <button
            type="button"
            className="file-archive__download"
            title="Tải xuống"
            aria-label={`Tải ${record.name}`}
            onClick={() => handleDownload(record)}
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M12 3v12m-5-5 5 5 5-5" />
              <path d="M4 17v4h16v-4" />
            </svg>
          </button>

          <button
            type="button"
            className="file-archive__delete"
            title="Xóa"
            aria-label={`Xóa ${record.name}`}
            onClick={() => setDeleteFile(record)}
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M3 6h18M8 6V4h8v2M5 6l1 15h12l1-15" />
              <path d="M10 10v7m4-7v7" />
            </svg>
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="file-archive">
      {/* BỘ LỌC VÀ TÌM KIẾM */}
      <div className="file-archive__toolbar">
        <Select
          label="Định dạng"
          options={formatOptions}
          value={format}
          onChange={(value) => {
            if (typeof value === "string") {
              setFormat(value);
            }
          }}
          className="file-archive__select"
        />

        <Search
          value={keyword}
          onChange={setKeyword}
          placeholder="Từ khóa"
          className="file-archive__search"
        />
      </div>

      {/* BẢNG TÀI LIỆU */}
      <Table<ArchiveFile> columns={columns} data={filteredFiles} rowKey="id" />

      {/* NÚT THÊM FILE MỚI */}
      <div className="file-archive__upload">
        <ActionButton
          type="upload"
          text="Thêm file mới"
          icon={addIcon}
          onFileSelect={handleAddFile}
        />
      </div>

      {/* MODAL XÁC NHẬN XÓA */}
      <ConfirmModal
        open={deleteFile !== null}
        message="Bạn có muốn xóa file lưu trữ này?"
        type="warning"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteFile(null)}
      />
    </div>
  );
};

export default FileArchive;
