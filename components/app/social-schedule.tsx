"use client";

import { useRef } from "react";
import { moveSocialPost } from "@/app/social/actions";
import { Button } from "@/components/ui/button";

export function SocialSchedule({ id, revision }: { id: string; revision: number }) {
  const offset = useRef<HTMLInputElement>(null);
  return (
    <form action={moveSocialPost} className="grid items-end gap-2 sm:grid-cols-[1fr_1fr_auto]" onSubmit={event => {
      const data = new FormData(event.currentTarget);
      const entered = String(data.get("date")) + "T" + String(data.get("time"));
      const local = new Date(entered);
      const adjusted = new Date(local.getTime() - local.getTimezoneOffset() * 60000);
      if (offset.current) offset.current.value = Number.isFinite(adjusted.valueOf()) &&
        adjusted.toISOString().slice(0, 16) === entered ? String(local.getTimezoneOffset()) : "";
    }}>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="revision" value={revision} />
      <input type="hidden" name="action" value="schedule" />
      <input type="hidden" name="offset" ref={offset} />
      <label className="grid gap-1 text-xs font-semibold">Local date<input className="min-h-11 rounded-lg border bg-background px-2" type="date" required name="date" /></label>
      <label className="grid gap-1 text-xs font-semibold">Local time<input className="min-h-11 rounded-lg border bg-background px-2" type="time" required name="time" /></label>
      <Button type="submit" className="min-h-11">Schedule post</Button>
    </form>
  );
}
