import "./UserProfile.css";

interface UserProfileProps {
  user: {
    name: string;
    role: string;
    avatar: string;
  };
  onProfileClick?: () => void;
  className?: string;
}

const UserProfile = ({
  user,
  onProfileClick,
  className,
}: UserProfileProps) => {
  return (
    <div
      className={`user-profile ${className ?? ""}`}
      onClick={onProfileClick}
    >
      <img
        src={user.avatar}
        alt={user.name}
        className="user-avatar"
      />

      <div className="user-info">
        <p className="user-name">
          {user.name}
        </p>

        <p className="user-role">
          {user.role}
        </p>
      </div>
    </div>
  );
};

export default UserProfile;