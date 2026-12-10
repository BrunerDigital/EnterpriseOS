export type SocialState = "draft" | "review" | "approved" | "scheduled" | "publishing" | "published" | "held" | "unknown" | "cancelled";

export const socialStates: Record<SocialState, string> = {
  draft: "Draft", review: "In review", approved: "Approved", scheduled: "Scheduled", publishing: "Publishing",
  published: "Published", held: "Held", unknown: "Needs reconciliation", cancelled: "Cancelled"
};

const transitions = {
  submit: { draft: "review" },
  approve: { review: "approved" },
  revise: { review: "draft", approved: "draft", scheduled: "draft", held: "draft" },
  schedule: { approved: "scheduled" },
  cancel: { draft: "cancelled", review: "cancelled", approved: "cancelled", scheduled: "cancelled", held: "cancelled" }
} satisfies Record<string, Partial<Record<SocialState, SocialState>>>;

export type SocialTransition = keyof typeof transitions;

export function nextSocialState(state: SocialState, action: string): SocialState | undefined {
  if (!Object.hasOwn(transitions, action)) return undefined;
  const from: Partial<Record<SocialState, SocialState>> = transitions[action as SocialTransition];
  return from[state];
}

export function publishAt(date: string, time: string, offsetMinutes: number, now = Date.now()) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^\d{2}:\d{2}$/.test(time) || !Number.isInteger(offsetMinutes) || Math.abs(offsetMinutes) > 14 * 60) return null;
  const wallTime = new Date(date + "T" + time + ":00Z");
  if (!Number.isFinite(wallTime.valueOf()) || wallTime.toISOString().slice(0, 16) !== date + "T" + time) return null;
  const utc = wallTime.valueOf() + offsetMinutes * 60000;
  if (utc <= now || utc > now + 90 * 86400000) return null;
  return new Date(utc).toISOString();
}

export function publicLink(url: string) {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" && !parsed.username && !parsed.password ? parsed.href : null;
  } catch {
    return null;
  }
}
