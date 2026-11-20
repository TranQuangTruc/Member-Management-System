import React, { useMemo, useState } from "react";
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

  const currentPage = Math.min(
    page,
    Math.max(1, Math.ceil(shown.length / RECIPIENT_PAGE_SIZE)),
  );
  const startIndex = (currentPage - 1) * RECIPIENT_PAGE_SIZE;
  const pageRecipients = shown.slice(
    startIndex,
    startIndex + RECIPIENT_PAGE_SIZE,
  );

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
              ...getRecipientFilterOptions(attendees, key),
            ];
            return (
              <Filter
                key={key}
                label={label}
                options={options}
                value={filters[key] || ""}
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

      {compact ? (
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
        total={shown.length}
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
