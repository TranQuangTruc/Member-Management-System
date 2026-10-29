import React, { useEffect, useRef, useState } from "react";
import styles from "./RichTextEditor.module.css";
import { EDITOR_COLORS, EDITOR_FONT_SIZES } from "../../../data/constantsNotification";
import { hasHtmlText, sanitizeHtml } from "../../../utils/sanitizeHtml";

type RichTextEditorProps = {
  value: string; // HTML
  onChange: (html: string) => void;
  placeholder?: string;
  error?: string;
  id?: string;
};

type MenuName = "color" | "size" | null;

/** Icon nhỏ cho thanh công cụ (vẽ bằng SVG để không cần thêm file ảnh) */
const Icon: React.FC<{ d: string }> = ({ d }) => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);

const ICONS = {
  eraser: "M20 20H9l-5-5a2 2 0 010-3L13 3a2 2 0 013 0l5 5a2 2 0 010 3l-9 9M8 8l8 8",
  ul: "M9 6h12M9 12h12M9 18h12M4 6h.01M4 12h.01M4 18h.01",
  ol: "M10 6h11M10 12h11M10 18h11M4 5l1-1v4M3.5 13h2l-2 3h2M3.5 18.5h2v2h-2",
  outdent: "M21 6H11M21 12H11M21 18H11M7 8l-4 4 4 4",
  indent: "M21 6H11M21 12H11M21 18H11M3 8l4 4-4 4",
  undo: "M3 7v6h6M3 13a9 9 0 109-9 9 9 0 00-6.7 3",
  redo: "M21 7v6h-6M21 13a9 9 0 11-9-9 9 9 0 016.7 3",
};

// Giữ vùng chọn trong editor khi bấm nút trên thanh công cụ
const keepSelection = (e: React.MouseEvent) => e.preventDefault();

/** Nút trên thanh công cụ (khai báo ngoài component để không bị tạo lại mỗi lần render) */
const ToolButton: React.FC<{
  label: string;
  onClick: () => void;
  children: React.ReactNode;
}> = ({ label, onClick, children }) => (
  <button
    type="button"
    className={styles.tool}
    title={label}
    aria-label={label}
    onMouseDown={keepSelection}
    onClick={onClick}
  >
    {children}
  </button>
);

/**
 * Trình soạn thảo văn bản đơn giản (B/I/U/S, màu, cỡ chữ, xóa định dạng, danh sách, thụt lề, hoàn tác).
 * Giá trị là HTML; chưa có component chung nên làm riêng trong feature Notification.
 */
const RichTextEditor: React.FC<RichTextEditorProps> = ({
  value,
  onChange,
  placeholder = "Say something",
  error,
  id,
}) => {
  const editorRef = useRef<HTMLDivElement>(null);
  const toolbarRef = useRef<HTMLDivElement>(null);
  const lastEmitted = useRef<string | null>(null); // tránh reset nội dung (nhảy con trỏ) khi chính editor vừa phát ra giá trị
  const [empty, setEmpty] = useState(!hasHtmlText(value));
  const [menu, setMenu] = useState<MenuName>(null);

  // Đổ giá trị từ ngoài vào editor (lần đầu hoặc khi form được nạp lại)
  useEffect(() => {
    const el = editorRef.current;
    if (!el || value === lastEmitted.current) return;
    el.innerHTML = sanitizeHtml(value);
    setEmpty(!hasHtmlText(value));
  }, [value]);

  // Đóng menu màu / cỡ chữ khi bấm ra ngoài thanh công cụ
  useEffect(() => {
    if (!menu) return;
    const close = (e: MouseEvent) => {
      if (!toolbarRef.current?.contains(e.target as Node)) setMenu(null);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [menu]);

  const emit = () => {
    const el = editorRef.current;
    if (!el) return;
    const html = el.innerHTML;
    lastEmitted.current = html;
    setEmpty(!hasHtmlText(html) && !el.querySelector("li"));
    onChange(html);
  };

  const exec = (command: string, arg?: string) => {
    editorRef.current?.focus();
    document.execCommand(command, false, arg);
    emit();
  };

  // Dán: chỉ lấy chữ thường để không kéo theo định dạng lạ
  const handlePaste = (e: React.ClipboardEvent<HTMLDivElement>) => {
    e.preventDefault();
    const text = e.clipboardData.getData("text/plain");
    document.execCommand("insertText", false, text);
  };

  return (
    <div className={`${styles.editor} ${error ? styles["editor--error"] : ""}`}>
      <div className={styles.toolbar} ref={toolbarRef} role="toolbar" aria-label="Định dạng nội dung">
        <ToolButton label="In đậm" onClick={() => exec("bold")}>
          <b>B</b>
        </ToolButton>
        <ToolButton label="In nghiêng" onClick={() => exec("italic")}>
          <i>I</i>
        </ToolButton>
        <ToolButton label="Gạch chân" onClick={() => exec("underline")}>
          <u>U</u>
        </ToolButton>
        <ToolButton label="Gạch ngang" onClick={() => exec("strikeThrough")}>
          <s>S</s>
        </ToolButton>

        <span className={styles.divider} aria-hidden="true" />

        {/* Màu chữ */}
        <div className={styles.menuWrap}>
          <button
            type="button"
            className={styles.tool}
            title="Màu chữ"
            aria-label="Màu chữ"
            aria-expanded={menu === "color"}
            onMouseDown={keepSelection}
            onClick={() => setMenu((m) => (m === "color" ? null : "color"))}
          >
            <span className={styles.colorA}>A</span>
          </button>
          {menu === "color" && (
            <div className={`${styles.menu} ${styles["menu--colors"]}`}>
              {EDITOR_COLORS.map((color) => (
                <button
                  key={color}
                  type="button"
                  className={styles.swatch}
                  style={{ background: color }}
                  aria-label={`Màu ${color}`}
                  onMouseDown={keepSelection}
                  onClick={() => {
                    exec("foreColor", color);
                    setMenu(null);
                  }}
                />
              ))}
            </div>
          )}
        </div>

        {/* Cỡ chữ */}
        <div className={styles.menuWrap}>
          <button
            type="button"
            className={styles.tool}
            title="Cỡ chữ"
            aria-label="Cỡ chữ"
            aria-expanded={menu === "size"}
            onMouseDown={keepSelection}
            onClick={() => setMenu((m) => (m === "size" ? null : "size"))}
          >
            <span className={styles.sizeA}>
              <small>A</small>A
            </span>
          </button>
          {menu === "size" && (
            <div className={styles.menu}>
              {EDITOR_FONT_SIZES.map((size) => (
                <button
                  key={size.value}
                  type="button"
                  className={styles.menuItem}
                  onMouseDown={keepSelection}
                  onClick={() => {
                    exec("fontSize", size.value);
                    setMenu(null);
                  }}
                >
                  {size.label}
                </button>
              ))}
            </div>
          )}
        </div>

        <ToolButton label="Xóa định dạng" onClick={() => exec("removeFormat")}>
          <Icon d={ICONS.eraser} />
        </ToolButton>

        <span className={styles.divider} aria-hidden="true" />

        <ToolButton label="Danh sách chấm" onClick={() => exec("insertUnorderedList")}>
          <Icon d={ICONS.ul} />
        </ToolButton>
        <ToolButton label="Danh sách số" onClick={() => exec("insertOrderedList")}>
          <Icon d={ICONS.ol} />
        </ToolButton>
        <ToolButton label="Thụt lề" onClick={() => exec("indent")}>
          <Icon d={ICONS.indent} />
        </ToolButton>
        <ToolButton label="Giảm thụt lề" onClick={() => exec("outdent")}>
          <Icon d={ICONS.outdent} />
        </ToolButton>

        <span className={styles.divider} aria-hidden="true" />

        <ToolButton label="Hoàn tác" onClick={() => exec("undo")}>
          <Icon d={ICONS.undo} />
        </ToolButton>
        <ToolButton label="Làm lại" onClick={() => exec("redo")}>
          <Icon d={ICONS.redo} />
        </ToolButton>
      </div>

      <div className={styles.area}>
        {empty && (
          <span className={styles.placeholder} aria-hidden="true">
            {placeholder}
          </span>
        )}
        <div
          ref={editorRef}
          id={id}
          className={styles.content}
          contentEditable
          suppressContentEditableWarning
          role="textbox"
          aria-multiline="true"
          aria-invalid={Boolean(error)}
          onInput={emit}
          onBlur={emit}
          onPaste={handlePaste}
        />
      </div>

      {error && <span className={styles.error}>{error}</span>}
    </div>
  );
};

export default RichTextEditor;
