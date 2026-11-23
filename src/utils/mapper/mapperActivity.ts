import type {
  ActivityParticipant,
  ActivityRecord,
  ActivityValues,
  Audience,
} from "../../types/typesActivity";
import type {
  Event as ApiEvent,
  JoinEvent as ApiJoinEvent,
} from "../../services/generated";

// Cấu trúc Event nhận từ Backend Swagger OpenAPI
export type ActivityBackendDto = ApiEvent;

// Cấu trúc người tham gia trả về từ Backend Swagger OpenAPI
export type ActivityJoinBackendDto = ApiJoinEvent;

// Payload tạo hoặc cập nhật Event theo Backend Swagger OpenAPI
export type ActivityMutationDto = ApiEvent;

// Chuyển thời gian từ API sang datetime-local theo giờ máy.
const formatLocalDateTime = (value?: string | null): string => {
  if (!value || value.startsWith("0001-01-01")) return "";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";

  const pad = (number: number) => String(number).padStart(2, "0");

  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
    date.getDate(),
  )}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
};

// Chuyển thời gian từ datetime-local sang ISO gửi Backend.
const formatApiDateTime = (value: string): string => {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toISOString();
};

// Chuyển dữ liệu form sang payload Event của Backend.
export const mapFormToApiActivity = (
  values: ActivityValues,
  eventId = 0,
  eventOrganizer = "",
): ActivityMutationDto => ({
  eventId,
  eventTitle: values.name.trim(),
  eventStart: formatApiDateTime(values.startsAt),
  eventEnd: formatApiDateTime(values.endsAt),
  eventOrganizer: eventOrganizer.trim(),
  eventLocation: values.location.trim(),
  eventAbstraction: values.content.trim(),
  eventOptions: [...values.audience],
  joinEvents: [],
});

// Đoán nhóm đối tượng từ loại thành viên backend trả về; không khớp thì xếp "individual".
const toAudience = (memberType: unknown): Audience => {
  const text = String(memberType ?? "").toLowerCase();
  if (text.includes("bch") || text.includes("committee")) return "committee";
  if (text.includes("liên kết") || text.includes("linked")) return "linked";
  if (text.includes("đơn vị") || text.includes("unit")) return "unit";
  if (text.includes("đối tác") || text.includes("partner")) {
    return text.includes("cá nhân") ? "individual-partner" : "business-partner";
  }
  return "individual";
};

// Chuyển một bản ghi đăng ký tham gia của Backend sang người tham gia ở Frontend.
const mapJoinToParticipant = (
  join: ActivityJoinBackendDto,
  index: number,
): ActivityParticipant => {
  const member = join.member;
  const ind = member?.individualCustomer;
  const exec = member?.executiveCommitee;
  const ent = member?.enterpriseCustomer;
  const cp = member?.customerPartner;
  const ip = member?.individualPartner;

  const code = join.memberCode ?? member?.loginCode ?? "";
  const name =
    ind?.fullName ??
    exec?.fullName ??
    ent?.nameVi ??
    cp?.nameVi ??
    ip?.fullName ??
    "";
  const email =
    ind?.email ??
    exec?.email ??
    ent?.email ??
    cp?.leaderEmail ??
    ip?.email ??
    "";

  const joinedAt = formatLocalDateTime(join.registerDate);
  return {
    id: `${join.eventId ?? "event"}-${code || index}`,
    code,
    name,
    email,
    audience: toAudience(member?.memberType),
    // Backend chỉ lưu thời điểm đăng ký: có registerDate thì coi là đã tham gia.
    attended: Boolean(joinedAt),
    joinedAt,
  };
};

// Chuyển dữ liệu Event từ Backend sang form Frontend.
export const mapApiToActivity = (data: ActivityBackendDto): ActivityRecord => ({
  id: String(data.eventId),
  organizer: data.eventOrganizer ?? "",
  name: data.eventTitle ?? "",
  startsAt: formatLocalDateTime(data.eventStart),
  endsAt: formatLocalDateTime(data.eventEnd),
  location: data.eventLocation ?? "",
  content: data.eventAbstraction ?? "",
  audience: (data.eventOptions ?? []) as Audience[],
  attachment: null,
  guests: [],
  participants: (data.joinEvents ?? []).map(mapJoinToParticipant),
});
