import React, { useEffect, useMemo, useRef, useState } from "react";
import styles from "./RecipientPicker.module.css";
import Filter, { FilterOption } from "../../../components/Filter/Filter";
import AttendeeTable from "../../Calendar/AttendeeTable/AttendeeTable";
import CompactRecipients from "./CompactRecipients";
import { emptyFilters } from "../../../constants/meeting";
import { recipientFilterFields } from "../../../constants/notification";
import Checkbox from "../../../components/Checkbox/Checkbox";
import Search from "../../../components/Search/Search";
import { searchItems } from "../../../utils/search";
import Pagination from "../../../components/Pagination/Pagination";
import useTableParams from "../../../hooks/useTableParams";
import {
  getNotificationRecipientPage,
  getNotificationRecipientCount,
} from "../../../services/notificationRecipientService";
import {
  notificationRecipientQuery,
  recipientFilterCode,
  filterNotificationRecipients,
  getRecipientFilterOptions,
} from "../../../utils/notificationRecipients";
import type {
  Attendee,
  ExtraEmail,
  FilterKey,
} from "../../../types/typesMeeting";

const RECIPIENT_PAGE_SIZE = 10;

type RecipientPickerProps = {
  attendees: Attendee[];
  serverPagination?: boolean; // phân trang bằng dữ liệu từ BE.
  onRecipientsLoaded?: (items: Attendee[]) => void;
  selectedIds: string[];
  onSelectedChange: (ids: string[]) => void;
  extraEmails: ExtraEmail[];
  onExtraEmailsChange: (emails: ExtraEmail[]) => void;
  error?: string;
  extraError?: string;
  compact?: boolean;
};

// Component chọn người nhận thông báo gồm các bộ lọc và danh sách người nhận.
const RecipientPicker: React.FC<RecipientPickerProps> = ({
  attendees,
  serverPagination = false,
  onRecipientsLoaded,
  selectedIds,
  onSelectedChange,
  extraEmails,
  onExtraEmailsChange,
  error,
  extraError,
  compact = false,
}) => {
  const [showSelectedOnly, setShowSelectedOnly] = useState(false);
  const selectedIdSet = useMemo(() => new Set(selectedIds), [selectedIds]);

  const {
    filters,
    setFilter,
    page,
    setPage,
    search,
    searchInput,
    setSearchInput,
    flushSearch,
  } = useTableParams({
    defaultFilters: emptyFilters,
  });

  const shown = useMemo(
    () =>
      searchItems(
        filterNotificationRecipients(
          showSelectedOnly
            ? attendees.filter((recipient) => selectedIdSet.has(recipient.id))
            : attendees,
          filters,
        ),
        search,
        (recipient) => [recipient.code, recipient.name, recipient.email],
      ),
    [attendees, filters, search, showSelectedOnly, selectedIdSet],
  );
  // Dùng cùng điều kiện cho API danh sách và API đếm tổng.
  const query = useMemo(
    () =>
      notificationRecipientQuery(filters, search, page, RECIPIENT_PAGE_SIZE),
    [filters, search, page],
  );
  const queryKey = JSON.stringify(query);
  const criteriaKey = JSON.stringify(
    query ? { ...query, pageNumber: 1 } : null,
  );
  const countCache = useRef(new Map<string, number>());
  const [result, setResult] = useState<{
    key: string;
    items: Attendee[];
    total: number;
  } | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!serverPagination || showSelectedOnly) return;
    if (!query) {
      setResult({ key: queryKey, items: [], total: 0 });
      setLoadError("");
      setLoading(false);
      return;
    }
    const controller = new AbortController();
    setLoading(true);
    setLoadError("");
    const load = async () => {
      try {
        const cachedCount = countCache.current.get(criteriaKey);
        const [items, total] = await Promise.all([
          getNotificationRecipientPage(query, controller.signal),
          cachedCount === undefined
            ? getNotificationRecipientCount(query, controller.signal)
            : Promise.resolve(cachedCount),
        ]);
        if (controller.signal.aborted) return;
        countCache.current.set(criteriaKey, total);
        const lastPage = Math.max(1, Math.ceil(total / RECIPIENT_PAGE_SIZE));
        if (page > lastPage) {
          setPage(lastPage);
          return;
        }
        setResult({ key: queryKey, items, total });
        onRecipientsLoaded?.(items);
      } catch (reason) {
        if (!controller.signal.aborted) {
          setResult(null);
          setLoadError(
            reason instanceof Error
              ? reason.message
              : "Không thể tải người nhận.",
          );
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };
    void load();
    return () => controller.abort();
  }, [
    serverPagination,
    showSelectedOnly,
    query,
    queryKey,
    criteriaKey,
    page,
    setPage,
    onRecipientsLoaded,
    attempt,
  ]);

  const remoteMode = serverPagination && !showSelectedOnly;
  const pending =
    remoteMode && (loading || (!loadError && result?.key !== queryKey));
  const totalRecipients = remoteMode
    ? (countCache.current.get(criteriaKey) ??
      (result?.key === queryKey ? result.total : 0))
    : shown.length;
  const currentPage = remoteMode
    ? page
    : Math.min(
        page,
        Math.max(1, Math.ceil(shown.length / RECIPIENT_PAGE_SIZE)),
      );
  const startIndex = (currentPage - 1) * RECIPIENT_PAGE_SIZE;
  const pageRecipients = remoteMode
    ? !pending && !loadError && result?.key === queryKey
      ? result.items
      : []
    : shown.slice(startIndex, startIndex + RECIPIENT_PAGE_SIZE);

  const selectedOnPage = pageRecipients.filter((recipient) =>
    selectedIdSet.has(recipient.id),
  ).length;

  const handleFilter = (key: FilterKey, value: string) => setFilter(key, value);

  const toggle = (id: string) =>
    onSelectedChange(
      selectedIds.includes(id)
        ? selectedIds.filter((x) => x !== id)
        : [...selectedIds, id],
    );

  const toggleCurrentPage = (checked: boolean) => {
    const ids = pageRecipients.map((recipient) => recipient.id);
    onSelectedChange(
      checked
        ? Array.from(new Set([...selectedIds, ...ids]))
        : selectedIds.filter((id) => !ids.includes(id)),
    );
  };

  return (
    <div className={styles.picker}>
      <div className={styles.toolbar}>
        <div className={styles.filters}>
          {recipientFilterFields.map(({ key, label }) => {
            const options: FilterOption[] = [
              { label: "Tất cả", value: "" },
              ...getRecipientFilterOptions(attendees, key, filters[key]),
            ];
            return (
              <Filter
                key={key}
                label={label}
                options={options}
                value={recipientFilterCode(filters[key] || "", key)}
                onChange={(value) => handleFilter(key, value)}
              />
            );
          })}
        </div>
        <div
          className={styles.search}
          role="search"
          aria-label="Tìm người nhận"
        >
          <Search
            value={searchInput}
            onChange={setSearchInput}
            placeholder="Từ khóa"
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                flushSearch();
              }
            }}
          />
        </div>
      </div>

      <div className={styles.selectionToolbar}>
        <p className={styles.selectionCount} role="status">
          Đã chọn {selectedIdSet.size} người · {selectedOnPage} người trên trang
          hiện tại
        </p>
        <Checkbox
          label="Xem người được chọn"
          checked={showSelectedOnly}
          onChange={(event) => {
            setShowSelectedOnly(event.target.checked);
            setPage(1);
          }}
        />
      </div>

      {pending ? (
        <p role="status" aria-label="Đang tải người nhận">
          Đang tải danh sách người nhận...
        </p>
      ) : remoteMode && loadError ? (
        <div role="alert">
          <p>{loadError}</p>
          <button
            type="button"
            onClick={() => {
              countCache.current.delete(criteriaKey);
              setAttempt((previous) => previous + 1);
            }}
          >
            Thử lại
          </button>
        </div>
      ) : compact ? (
        <CompactRecipients
          attendees={pageRecipients}
          startIndex={startIndex}
          selectedIds={selectedIds}
          onToggle={toggle}
          onToggleAll={toggleCurrentPage}
          emails={extraEmails}
          onEmailsChange={onExtraEmailsChange}
          emailError={extraError}
          allowExtraEmails={false}
        />
      ) : (
        <AttendeeTable
          mode="select"
          attendees={pageRecipients}
          startIndex={startIndex}
          selectedIds={selectedIds}
          onToggle={toggle}
          onToggleAll={toggleCurrentPage}
        />
      )}

      <Pagination
        total={totalRecipients}
        currentPage={currentPage}
        pageSize={RECIPIENT_PAGE_SIZE}
        onChange={setPage}
      />

      <p>
        Chỉ hỗ trợ người nhận trong danh sách khách hàng; chưa hỗ trợ email bên
        ngoài.
      </p>
      {(error || extraError) && (
        <span className={styles.error} role="alert">
          {error || extraError}
        </span>
      )}
    </div>
  );
};

export default RecipientPicker;
