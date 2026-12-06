import styles from "./MobileFormStepper.module.css";

export interface MobileFormStep {
  key: string;
  label: string;
  shortLabel?: string;
  errorCount?: number;
}

export interface MobileFormStepperProps {
  steps: MobileFormStep[];
  activeStep: number;
  mode: "linear" | "free";
  onStepChange: (index: number) => void;
  maxReachedStep?: number;
  className?: string;
}

/**
 * Thanh chuyển bước cho form trên Mobile (<= 767px):
 * - linear (Thêm mới): tiến tuần tự từng bước, bước đã qua có dấu tick và quay lại được.
 * - free (Chỉnh sửa): nhảy tự do giữa mọi tab, hiển thị badge đếm số lỗi từng mục.
 */
const MobileFormStepper = ({
  steps,
  activeStep,
  mode,
  onStepChange,
  maxReachedStep,
  className = "",
}: MobileFormStepperProps) => {
  if (steps.length === 0) return null;

  const reached = maxReachedStep ?? activeStep;
  const current = steps[activeStep] ?? steps[0];

  if (mode === "linear") {
    return (
      <div className={`${styles.stepperCard} ${className}`}>
        <div
          className={styles.linearTrack}
          role="tablist"
          aria-label="Các bước nhập thông tin"
        >
          {steps.map((step, index) => {
            const isActive = index === activeStep;
            const isDone = index < activeStep;
            const isReachable = index <= reached;

            return (
              <button
                key={step.key}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-current={isActive ? "step" : undefined}
                disabled={!isReachable}
                className={[
                  styles.linearItem,
                  isActive ? styles.linearItemActive : "",
                  isDone ? styles.linearItemDone : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
                onClick={() => onStepChange(index)}
              >
                <span className={styles.circle} aria-hidden="true">
                  {isDone ? "✓" : index + 1}
                </span>
                <span className={styles.linearLabel}>
                  {step.shortLabel ?? step.label}
                </span>
              </button>
            );
          })}
        </div>

        <div className={styles.stepCaption}>
          <span className={styles.stepCount}>
            Bước {activeStep + 1}/{steps.length}
          </span>
          <span className={styles.stepTitle}>{current.label}</span>
        </div>
      </div>
    );
  }

  return (
    <div className={`${styles.stepperCard} ${className}`}>
      <div
        className={styles.freeRow}
        role="tablist"
        aria-label="Các mục chỉnh sửa"
      >
        {steps.map((step, index) => {
          const isActive = index === activeStep;
          const errorCount = step.errorCount ?? 0;

          return (
            <button
              key={step.key}
              type="button"
              role="tab"
              aria-selected={isActive}
              className={[
                styles.freeTab,
                isActive ? styles.freeTabActive : "",
                errorCount > 0 ? styles.freeTabError : "",
              ]
                .filter(Boolean)
                .join(" ")}
              onClick={() => onStepChange(index)}
            >
              <span>{step.shortLabel ?? step.label}</span>
              {errorCount > 0 && (
                <span
                  className={styles.errorBadge}
                  aria-label={`${errorCount} lỗi`}
                >
                  {errorCount}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default MobileFormStepper;

