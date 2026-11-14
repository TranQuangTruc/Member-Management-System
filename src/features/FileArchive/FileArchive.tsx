import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useOutletContext } from "react-router-dom";

import Table, { TableColumn } from "../../components/Table/Table";
import Search from "../../components/Search/Search";
import Filter, { FilterOption } from "../../components/Filter/Filter";
import ConfirmModal from "../../components/ConfirmModal/ConfirmModal";
import type {
  MainContext,
  PageAction,
} from "../../layouts/MainScreen/MainScreen";
import { searchItems } from "../../utils/search";
import { usePermission } from "../../hooks/usePermission";
import {
  getListDocument,
  addDocument,
  deleteDocument,
  downloadDocument,
} from "../../services/apiDocument";
import { toast } from "../../utils/toast";
import downloadIcon from "../../assets/icons/fi_download.svg";
import deleteIcon from "../../assets/icons/ant-design_delete-outlined.svg";

import styles from "./FileArchive.module.css";

type ArchiveFile = {
  name: string;
  format: string;
};

const getFullFileName = (file: ArchiveFile) =>
  file.name.toLowerCase().endsWith(file.format.toLowerCase())
    ? file.name
    : `${file.name}${file.format}`;

const formatOptions: FilterOption[] = [
  { label: "Tất cả", value: "" },
  { label: ".docx", value: ".docx" },
  { label: ".xlsx", value: ".xlsx" },
  { label: ".pdf", value: ".pdf" },
  { label: ".txt", value: ".txt" },
];

const FileArchive: React.FC = () => {
  const { setActions } = useOutletContext<MainContext>();
  const { hasPermission } = usePermission();

  const [files, setFiles] = useState<ArchiveFile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [keyword, setKeyword] = useState("");
  const [format, setFormat] = useState("");
  const [deleteFile, setDeleteFile] = useState<ArchiveFile | null>(null);

  const pendingMutation = useRef(false);
  const listRequest = useRef<AbortController | null>(null);

  const loadFiles = useCallback(async () => {
    listRequest.current?.abort();
    const controller = new AbortController();
    listRequest.current = controller;
    setLoading(true);
    setError("");

    try {
      const data = await getListDocument({ signal: controller.signal });
      if (controller.signal.aborted) return;
      setFiles(
        data.map((item) => ({
          name: item.fileName,
          format: item.fileExtension
            ? `.${item.fileExtension.replace(/^\.+/, "").toLowerCase()}`
            : "",
        })),
      );
    } catch (error) {
      if (controller.signal.aborted) return;
      const message =
        error instanceof Error
          ? error.message
          : "Không thể tải danh sách tài liệu.";
      setError(message);
      toast.error(message);
    } finally {
      if (!controller.signal.aborted) setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadFiles();
    return () => listRequest.current?.abort();
  }, [loadFiles]);

  // Lọc file theo từ khóa và định dạng.
  const filteredFiles = useMemo(() => {
    const searchedFiles = searchItems(files, keyword, (file) => [file.name]);

    return searchedFiles.filter((file) => !format || file.format === format);
  }, [files, keyword, format]);
  const handleAddFile = useCallback(
    async (file: File) => {
      if (pendingMutation.current) return;
      const dotIndex = file.name.lastIndexOf(".");
      const hasExtension = dotIndex > 0;
      pendingMutation.current = true;
      setBusy(true);
      try {
        const result = await addDocument({
          fileName: hasExtension ? file.name.slice(0, dotIndex) : file.name,
          fileUpload: file,
          fileExtension: hasExtension
            ? file.name.slice(dotIndex).toLowerCase()
            : "",
        });
        // BE trả HTTP 200 cả khi upload lỗi; kiểm tra nội dung phản hồi.
        if (result.trim() !== "Uploaded") {
          throw new Error(result || "Không thể thêm tài liệu.");
        }
        toast.success("Đã thêm tài liệu.");
        await loadFiles();
      } catch (error) {
        toast.error(
          error instanceof Error ? error.message : "Không thể thêm tài liệu.",
        );
      } finally {
        pendingMutation.current = false;
        setBusy(false);
      }
    },
    [loadFiles],
  );

  useEffect(() => {
    const actions: PageAction[] = [];
    if (hasPermission("1.5")) {
      actions.push({
        type: "upload",
        text: "Thêm file mới",
        onFileSelect: handleAddFile,
      });
    }
    setActions(actions);

    return () => {
      setActions([]);
    };
  }, [setActions, handleAddFile, hasPermission]);
  const handleDownload = async (file: ArchiveFile) => {
    try {
      const fullName = getFullFileName(file);
      const blob = await downloadDocument(fullName);
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = fullName;
      document.body.appendChild(link);
      try {
        link.click();
      } finally {
        link.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      }
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Không thể tải tài liệu.",
      );
    }
  };
  const handleConfirmDelete = async () => {
    if (!deleteFile || pendingMutation.current) return;
    pendingMutation.current = true;
    setBusy(true);
    try {
      await deleteDocument(getFullFileName(deleteFile));
      setDeleteFile(null);
      toast.success("Đã xóa tài liệu.");
      await loadFiles();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Không thể xóa tài liệu.",
      );
    } finally {
      pendingMutation.current = false;
      setBusy(false);
    }
  };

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
        <div className={styles["file-archive-actions"]}>
          {hasPermission("1.2") && (
            <button
              type="button"
              className={styles["file-archive-download"]}
              title="Tải xuống"
              aria-label={`Tải ${record.name}`}
              onClick={() => handleDownload(record)}
            >
              <img src={downloadIcon} alt="" />
            </button>
          )}

          {hasPermission("1.3") && (
            <button
              type="button"
              className={styles["file-archive-delete"]}
              disabled={busy}
              title="Xóa"
              aria-label={`Xóa ${record.name}`}
              onClick={() => setDeleteFile(record)}
            >
              <img src={deleteIcon} alt="" />
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className={styles["file-archive"]}>
      <div className={styles["file-archive-toolbar"]}>
        <Filter
          label="Định dạng"
          options={formatOptions}
          value={format}
          onChange={setFormat}
          className={styles["file-archive-filter"]}
        />

        <Search
          value={keyword}
          onChange={setKeyword}
          placeholder="Từ khóa"
          className={styles["file-archive-search"]}
        />
      </div>

      <Table<ArchiveFile>
        columns={columns}
        data={filteredFiles}
        rowKey={getFullFileName}
        loading={loading || busy}
        emptyText={error || "Không có dữ liệu phù hợp"}
      />

      <ConfirmModal
        open={deleteFile !== null}
        message="Bạn có muốn xóa file lưu trữ này?"
        type="warning"
        onConfirm={handleConfirmDelete}
        onCancel={() => {
          if (!pendingMutation.current) setDeleteFile(null);
        }}
      />
    </div>
  );
};

export default FileArchive;
