import Status, { type StatusType } from "../Status/Status";
import styles from "./MobileFormHero.module.css";

export interface MobileFormHeroProps {
  name: string;
  code?: string;
  subtitle?: string;
  avatarUrl?: string;
  status?: {
    type: StatusType;
    text: string;
  };
  className?: string;
}

const getInitials = (name: string): string => {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return "HC";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
};

/**
 * Thẻ tóm tắt đầu trang trên Mobile khi xem chi tiết (Phương án A: Hero + Section Cards).
 */
const MobileFormHero = ({
  name,
  code,
  subtitle,
  avatarUrl,
  status,
  className = "",
}: MobileFormHeroProps) => {
  const displayName = name.trim() || "Thông tin chi tiết";

  return (
    <div className={`${styles.heroCard} ${className}`}>
      <div className={styles.topRow}>
        <div className={styles.avatar} aria-hidden="true">
          {avatarUrl ? (
            <img src={avatarUrl} alt="" className={styles.avatarImg} />
          ) : (
            getInitials(displayName)
          )}
        </div>

        <div className={styles.identity}>
          <h2 className={styles.title}>{displayName}</h2>
          {subtitle && <p className={styles.sub}>{subtitle}</p>}
        </div>
      </div>

      {(code || status) && (
        <div className={styles.bottomRow}>
          {code && <span className={styles.codeChip}>Mã: {code}</span>}
          {status && <Status status={status.type} text={status.text} />}
        </div>
      )}
    </div>
  );
};

export default MobileFormHero;
