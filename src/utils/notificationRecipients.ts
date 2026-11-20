import {
  fieldOptions,
  marketOptions,
  targetCustomerOptions,
  type Option,
} from "../constants/options";
import type { Attendee, AttendeeFilters, FilterKey } from "../types/typesMeeting";

type RecipientValue = string | string[] | null | undefined;

const recipientCatalogs: Partial<Record<FilterKey, Option[]>> = {
  field: fieldOptions,
  market: marketOptions,
  targetCustomer: targetCustomerOptions,
};

export const splitRecipientValues = (value: RecipientValue): string[] => {
  const entries = Array.isArray(value) ? value : [value ?? ""];
  const values = entries.reduce<string[]>(
    (result, entry) => result.concat(entry.split(";").map((part) => part.trim())),
    [],
  );
  return Array.from(new Set(values.filter(Boolean)));
};

export const mapRecipientLabels = (value: RecipientValue, key: FilterKey): string => {
  const options = recipientCatalogs[key] ?? [];
  const labels = splitRecipientValues(value).map(
    (code) => options.find((option) => option.value === code)?.label ?? code,
  );
  return Array.from(new Set(labels)).join("; ");
};

export const getRecipientFilterOptions = (attendees: Attendee[], key: FilterKey): Option[] => {
  const values = attendees.reduce<string[]>(
    (result, attendee) => result.concat(splitRecipientValues(attendee[key])),
    [],
  );
  return Array.from(new Set(values)).map((value) => ({ value, label: value }));
};

export const filterNotificationRecipients = (
  attendees: Attendee[],
  filters: AttendeeFilters,
): Attendee[] =>
  attendees.filter((attendee) =>
    (Object.keys(filters) as FilterKey[]).every(
      (key) => !filters[key] || splitRecipientValues(attendee[key]).includes(filters[key]),
    ),
  );
