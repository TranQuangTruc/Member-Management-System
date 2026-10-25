import type { KeyboardEvent } from "react";

export const handleFormEnter = (e: KeyboardEvent<HTMLFormElement>) => {
  if (e.key !== "Enter") return;
  const target = e.target;
  if (!(target instanceof HTMLInputElement)) return;
  // Bỏ qua các input không cần chuyển focus
  if (
    target.disabled ||
    target.readOnly ||
    target.type === "hidden" ||
    target.type === "submit" ||
    target.type === "button" ||
    target.type === "checkbox"
  ) {
    return;
  }
  const form = e.currentTarget;
  const fields = Array.from(
    form.querySelectorAll<HTMLInputElement>(
      'input:not([type="hidden"]):not([type="submit"]):not([type="button"]):not([type="checkbox"]):not([disabled]):not([readonly])'
    )
  ).filter((field) => field.tabIndex !== -1);
  const index = fields.indexOf(target);
  if (index === -1) return;
  // Còn ô tiếp theo thì chuyển focus
  if (index < fields.length - 1) {
    e.preventDefault();
    fields[index + 1].focus();
  }
  // Nếu là ô cuối cùng thì không chặn Enter.
  // Trình duyệt sẽ tự gửi form.
};
