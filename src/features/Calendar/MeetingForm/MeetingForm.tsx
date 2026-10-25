import React, { useMemo, useState } from "react";
import styles from "./MeetingForm.module.css";
import Input from "../../../components/Input/Input";
import Button from "../../../components/Button/Button";
import AttendeeTable from "../AttendeeTable/AttendeeTable";
import AttendeeFilter from "./AttendeeFilter";
import EmailList from "./EmailList";
import TimeField from "./TimeField";
import { EMPTY_FILTERS, EVENT_KIND_TEXT } from "../../../data/constantsMeeting";
import {
  createEmptyForm,
  filterAttendees,
  validateMeetingForm,
} from "../../../utils/meeting";
import type {
  Attendee,
  EventType,
  AttendeeFilters,
  ExtraEmail,
  FilterKey,
  FormMode,
  MeetingFormValues,
} from "../../../types/typesMeeting";

type MeetingFormProps = {
  mode: FormMode; // create: Thêm mới, edit: Chỉnh sửa
  kind?: EventType; // meeting (mặc định) | event: đổi tiêu đề và nhãn
  attendees: Attendee[]; // Toàn bộ khách hàng để chọn
  initialValues?: MeetingFormValues; // Giá trị ban đầu (mode edit)
  onSubmit: (values: MeetingFormValues) => void;
  onCancel: () => void; // Nút Huỷ
  onCancelMeeting?: () => void; // Nút "Hủy lịch" (chỉ mode edit) - page nên mở ConfirmModal type="danger"
};

/** Form dùng chung cho Thêm lịch họp và Chỉnh sửa lịch họp */
const MeetingForm: React.FC<MeetingFormProps> = ({
  mode,
  kind = "meeting",
  attendees,
  initialValues,
  onSubmit,
  onCancel,
  onCancelMeeting,
}) => {
  const isEdit = mode === "edit";
  const text = EVENT_KIND_TEXT[kind];

  const [values, setValues] = useState<MeetingFormValues>(
    initialValues ?? createEmptyForm(),
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [filters, setFilters] = useState<AttendeeFilters>(EMPTY_FILTERS);
  const [keyword, setKeyword] = useState("");

  // Danh sách sau khi lọc
  const shown = useMemo(
    () => filterAttendees(attendees, filters, keyword),
    [attendees, filters, keyword],
  );

  // Handler chung cho mọi Input/textarea (theo name field)
  const handleChange = (name: string, value: string) =>
    setValues((prev) => ({
      ...prev,
      [name as keyof MeetingFormValues]: value,
    }));

  const handleFilter = (key: FilterKey, value: string) =>
    setFilters((prev) => ({ ...prev, [key]: value }));

  // Chọn / bỏ chọn 1 người tham dự
  const toggleAttendee = (id: string) =>
    setValues((prev) => ({
      ...prev,
      attendeeIds: prev.attendeeIds.includes(id)
        ? prev.attendeeIds.filter((x) => x !== id)
        : [...prev.attendeeIds, id],
    }));

  // Chọn / bỏ chọn tất cả những người đang hiển thị (sau lọc)
  const toggleAll = (checked: boolean) => {
    const ids = shown.map((a) => a.id);
    setValues((prev) => ({
      ...prev,
      attendeeIds: checked
        ? Array.from(new Set([...prev.attendeeIds, ...ids]))
        : prev.attendeeIds.filter((id) => !ids.includes(id)),
    }));
  };

  const setEmails = (extraEmails: ExtraEmail[]) =>
    setValues((prev) => ({ ...prev, extraEmails }));

  const handleSubmit = () => {
    const errs = validateMeetingForm(values, mode, kind);
    setErrors(errs);
    if (Object.keys(errs).length === 0) onSubmit(values);
  };

  return (
    <div className={styles.form}>
      <h1 className={styles["form__title"]}>
        {isEdit ? text.editTitle : text.createTitle}
      </h1>

      <div className={styles["form__grid"]}>
        {/* Cột trái */}
        <div className={styles["form__col"]}>
          <Input
            label={text.host}
            name="host"
            placeholder={text.host}
            value={values.host}
            error={errors.host}
            onChange={(v) => handleChange("host", v)}
          />
          <Input
            label="Tiêu đề"
            name="title"
            placeholder="Nhập tiêu đề"
            value={values.title}
            error={errors.title}
            onChange={(v) => handleChange("title", v)}
          />
          {!isEdit && (
            <Input
              label="Mã chương trình"
              name="programCode"
              placeholder="Chọn/nhập mã chương trình"
              value={values.programCode}
              onChange={(v) => handleChange("programCode", v)}
            />
          )}

          {/* Nội dung: textarea (chưa có component chung) */}
          <div className={styles.field}>
            <label className={styles["field__label"]} htmlFor="meeting-content">
              {text.content}
            </label>
            <textarea
              id="meeting-content"
              name="content"
              className={styles["field__textarea"]}
              placeholder={`Nhập ${text.content.toLowerCase()}`}
              value={values.content}
              onChange={(e) => handleChange("content", e.target.value)}
            />
          </div>
        </div>

        {/* Cột phải */}
        <div className={styles["form__col"]}>
          <Input
            label="Địa điểm"
            name="location"
            placeholder="Nhập địa điểm"
            value={values.location}
            error={errors.location}
            onChange={(v) => handleChange("location", v)}
          />
          <TimeField
            label="Thời gian bắt đầu"
            prefix="start"
            hour={values.startHour}
            minute={values.startMinute}
            date={values.startDate}
            error={errors.startDate}
            onChange={handleChange}
          />
          <TimeField
            label="Thời gian kết thúc"
            prefix="end"
            hour={values.endHour}
            minute={values.endMinute}
            date={values.endDate}
            error={errors.endDate}
            onChange={handleChange}
          />
          {isEdit && (
            <div className={styles["form__cancel-meeting"]}>
              <Button
                text="Hủy lịch"
                onClick={onCancelMeeting}
                className={styles["form__danger"]}
              />
            </div>
          )}
        </div>
      </div>

      <div className={styles["form__attendees"]}>
        <h2 className={styles["form__section"]}>Người tham dự</h2>
        <AttendeeFilter
          attendees={attendees}
          filters={filters}
          keyword={keyword}
          onFilterChange={handleFilter}
          onKeywordChange={setKeyword}
        />
        <AttendeeTable
          mode="select"
          attendees={shown}
          selectedIds={values.attendeeIds}
          onToggle={toggleAttendee}
          onToggleAll={toggleAll}
          extra={
            <EmailList
              emails={values.extraEmails}
              error={errors.extraEmails}
              onChange={setEmails}
            />
          }
        />
      </div>

      <div className={styles["form__actions"]}>
        <Button text="Huỷ" primary={false} onClick={onCancel} />
        <Button text={isEdit ? "Cập nhật" : "Thêm"} onClick={handleSubmit} />
      </div>
    </div>
  );
};

export default MeetingForm;
