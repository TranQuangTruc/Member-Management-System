import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useOutletContext } from "react-router-dom";
import Button from "../../components/Button/Button";
import ConfirmModal from "../../components/ConfirmModal/ConfirmModal";
import DateRangePicker, { type DateRangeValue } from "../../components/DateRangePicker/DateRangePicker";
import paginationStyles from "../../components/Pagination/Pagination.module.css";
import Search from "../../components/Search/Search";
import Table, { type TableColumn } from "../../components/Table/Table";
import SponsorModal from "../../features/Sponsor/SponsorModal";
import type { MainContext, PageAction } from "../../layouts/MainScreen/MainScreen";
import { usePermission } from "../../hooks/usePermission";
import { useTableParams } from "../../hooks/useTableParams";
import { addSponsor, deleteSponsor, getListSponsor } from "../../services/apiSponsor";
import type { SponsorDisplayRecord, SponsorPayload } from "../../types/typesDonation";
import { loadSponsorProfiles, mapSponsorList } from "../../utils/sponsor";
import { searchItems } from "../../utils/search";
import { toast } from "../../utils/toast";
import infoIcon from "../../assets/icons/fi_info.svg";
import deleteIcon from "../../assets/icons/ant-design_delete-outlined.svg";
import styles from "./Sponsor.module.css";

const pageSize = 6;
const scopeFilters = { memberCode: "" };

// Giữ bố cục tài trợ hiện có, chỉ hiển thị dữ liệu thật đã được API trả về.
const Sponsor = () => {
  const { setActions } = useOutletContext<MainContext>();
  const { hasPermission } = usePermission();
  const canRead = hasPermission("9.1");
  const canAdd = hasPermission("9.3");
  const canDelete = hasPermission("9.2");
  const { page, setPage, filters, setFilter } = useTableParams({ defaultFilters: scopeFilters });
  const memberCode = filters.memberCode.trim() || "All";
  const [keyword, setKeyword] = useState("");
  const [dateRange, setDateRange] = useState<DateRangeValue>({ startDate: "", endDate: "" });
  const [records, setRecords] = useState<SponsorDisplayRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [refresh, setRefresh] = useState(0);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [selectedInfoId, setSelectedInfoId] = useState<number | null>(null);
  const [selectedDeleteId, setSelectedDeleteId] = useState<number | null>(null);
  const [deleteError, setDeleteError] = useState("");
  const [deleting, setDeleting] = useState(false);
  const deletingRef = useRef(false);
  const selectedRecord = records.find((record) => record.id === selectedInfoId);

  // Hủy request cũ khi đổi mã/trang để không hiển thị dữ liệu của phạm vi trước.
  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    setRecords([]);
    setError("");
    if (!canRead) {
      setLoading(false);
      return () => controller.abort();
    }
    setLoading(true);
    getListSponsor({ memberCode, pageNumber: page, pageSize, signal: controller.signal })
      .then(mapSponsorList)
      .then(loadSponsorProfiles)
      .then((data) => {
        if (active) setRecords(data);
      })
      .catch((requestError: unknown) => {
        if (active && !controller.signal.aborted) {
          setError(requestError instanceof Error ? requestError.message : "Không thể tải danh sách tài trợ.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
      controller.abort();
    };
  }, [memberCode, page, refresh, canRead]);

  // Chưa có API xuất toàn bộ nên không xuất CSV từ trang đang xem.
  const handleExport = useCallback(() => {
    setNotice("Chưa thể xuất CSV: API chưa cung cấp cách lấy toàn bộ dữ liệu tài trợ.");
  }, []);

  useEffect(() => {
    const actions: PageAction[] = [];
    if (canAdd) actions.push({ type: "add", text: "Thêm mới", onClick: () => setIsAddOpen(true) });
    if (canRead) actions.push({ type: "export", text: "Xuất file (.csv)", onClick: handleExport });
    setActions(actions);
    return () => setActions([]);
  }, [setActions, handleExport, canAdd, canRead]);

  // Chỉ đóng form và tải lại danh sách sau khi POST thành công.
  const handleAdd = async (input: SponsorPayload) => {
    if (!canAdd) throw new Error("Bạn không có quyền thêm tài trợ.");
    await addSponsor(input);
    setIsAddOpen(false);
    // setFilter đã đưa về trang 1; gọi thêm setPage sẽ có thể ghi đè query mã vừa lưu.
    setFilter("memberCode", "");
    setKeyword("");
    setDateRange({ startDate: "", endDate: "" });
    setRefresh((previous) => previous + 1);
    setNotice("");
    toast.success("Đã thêm tài trợ thành công.");
  };

  // Chặn gửi DELETE lặp và giữ thông báo lỗi trong hộp xác nhận.
  const handleDelete = async () => {
    if (selectedDeleteId === null || deletingRef.current || !canDelete) return;
    deletingRef.current = true;
    setDeleting(true);
    setDeleteError("");
    try {
      await deleteSponsor(selectedDeleteId);
      setSelectedDeleteId(null);
      setSelectedInfoId(null);
      setRefresh((previous) => previous + 1);
      setNotice("");
      toast.success("Đã xóa tài trợ thành công.");
    } catch (requestError) {
      setDeleteError(requestError instanceof Error ? requestError.message : "Không thể xóa tài trợ.");
    } finally {
      deletingRef.current = false;
      setDeleting(false);
    }
  };

  const filteredRecords = searchItems(records, keyword, (record) => [
    record.customerName, record.memberCode, record.sponsorContent, record.quantity, record.unitPrice,
  ]);
  const rows: (SponsorDisplayRecord & { total?: boolean })[] = filteredRecords.length
    ? [...filteredRecords, { id: -1, total: true }] : [];
  const columns: TableColumn<SponsorDisplayRecord & { total?: boolean }>[] = [
    { key: "index", title: "STT", width: "5%", align: "center",
      render: (_value, record, index) => record.total ? "" : (page - 1) * pageSize + index + 1 },
    { key: "customer", title: "Tên Khách hàng", width: "15%",
      render: (_value, record) => record.total ? "" : record.customerName },
    { key: "product", title: "Sản phẩm tài trợ", width: "16%",
      render: (_value, record) => record.total ? "Tổng cộng (VNĐ)" : record.product },
    { key: "unit", title: "Đơn vị", width: "8%", render: (_value, record) => record.total ? "" : record.unit },
    { key: "quantity", title: "Số lượng", width: "8%", align: "center", render: (_value, record) => record.total ? "" : record.quantity },
    { key: "amount", title: "Thành tiền (VNĐ)", width: "17%", align: "right",
      render: (_value, record) => !record.total && record.unitPrice !== undefined && record.quantity !== undefined
        ? (record.unitPrice * record.quantity).toLocaleString("vi-VN") : undefined },
    { key: "date", title: "Ngày tài trợ", width: "10%", align: "center", render: (_value, record) => record.total ? "" : record.date },
    { key: "recipient", title: "Người nhận", width: "12%", render: (_value, record) => record.total ? "" : record.recipient },
    {
      key: "actions", title: "Hành động", width: "9%", align: "center",
      render: (_value, record) => record.total ? "" : <div className={styles.rowActions}>
        {canRead && <button type="button" className={styles.iconButton} aria-label={"Chi tiết tài trợ " + record.id}
          onClick={() => setSelectedInfoId(record.id)}><img src={infoIcon} alt="" /></button>}
        {canDelete && <button type="button" className={styles.iconButton} aria-label={"Xóa tài trợ " + record.id}
          onClick={() => { setSelectedDeleteId(record.id); setDeleteError(""); }}><img src={deleteIcon} alt="" /></button>}
      </div>,
    },
  ];

  const emptyText = !canRead ? "Bạn không có quyền xem tài trợ."
    : error ? "Không thể tải dữ liệu tài trợ."
      : keyword.trim() ? "Không tìm thấy tài trợ phù hợp với từ khóa."
        : memberCode === "All" ? "Chưa có dữ liệu tài trợ."
          : "Chưa có dữ liệu tài trợ với mã thành viên này.";

  return <section className={"content " + styles.page} aria-labelledby="sponsor-title">
    <h1 id="sponsor-title" className="h1">Danh sách tài trợ</h1>
    <div className={styles.toolbar}>
      <DateRangePicker label="Ngày tài trợ" value={dateRange} onChange={setDateRange} />
      <Search value={keyword} placeholder="Từ khóa" className={styles.search} onChange={setKeyword} />
    </div>
    {notice && <p role="status" className={styles.notice}>{notice}</p>}
    {error && <div role="alert" className={styles.notice}>
      <p>{error}</p>
      <Button text="Thử lại" primary={false} onClick={() => setRefresh((previous) => previous + 1)} />
    </div>}
    <Table columns={columns} data={loading ? [] : rows} rowKey="id" className={styles.table} hasTotalRow={rows.length > 0} loading={loading} emptyText={emptyText} />
    <nav className={`${paginationStyles.pagination} ${styles.pagination}`} aria-label="Phân trang tài trợ">
      <button type="button" className={`${paginationStyles.button} ${paginationStyles.arrow}`}
        aria-label="Trang trước" disabled={loading || page <= 1 || !canRead} onClick={() => { setKeyword(""); setPage(page - 1); }}>
        <svg width="8" height="12" viewBox="0 0 8 12" aria-hidden="true"><path d="M7 1L1 6L7 11" fill="currentColor" /></svg>
      </button>
      <span className={`${paginationStyles.button} ${paginationStyles.active}`} aria-current="page">{page}</span>
      <button type="button" className={`${paginationStyles.button} ${paginationStyles.arrow}`}
        aria-label="Trang sau" disabled={loading || records.length < pageSize || !canRead} onClick={() => { setKeyword(""); setPage(page + 1); }}>
        <svg width="8" height="12" viewBox="0 0 8 12" aria-hidden="true"><path d="M1 11L7 6L1 1" fill="currentColor" /></svg>
      </button>
    </nav>
    <p className={styles.notice}>Ghi chú: API chưa có sản phẩm, đơn vị, ngày tài trợ, người nhận, tệp đính kèm hoặc mã chương trình; các ô tương ứng chưa có dữ liệu. Lọc ngày, tổng tiền toàn bộ và xuất CSV đang chờ API. Tìm kiếm chỉ áp dụng cho trang đang xem; phân trang chưa có tổng số trang.</p>
    <SponsorModal open={isAddOpen || Boolean(selectedRecord)} record={selectedRecord} memberCode={memberCode === "All" ? "" : memberCode}
      onClose={() => { setIsAddOpen(false); setSelectedInfoId(null); }} onSubmit={handleAdd} />
    {createPortal(<ConfirmModal open={selectedDeleteId !== null}
      message={deleting ? "Đang xóa tài trợ..." : deleteError || "Bạn chắc chắn muốn xóa tài trợ này?"}
      onCancel={() => { if (!deletingRef.current) { setSelectedDeleteId(null); setDeleteError(""); } }}
      onConfirm={handleDelete} />, document.body)}
  </section>;
};

export default Sponsor;
