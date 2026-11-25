"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui";
import { queueNeighbours } from "@/lib/api/grading";

export function useQueueNeighbours(id: string) {
  const [neighbours, setNeighbours] = useState<{ previous: string | null; next: string | null }>({ previous: null, next: null });
  useEffect(() => setNeighbours(queueNeighbours(id)), [id]);
  return neighbours;
}

/** Previous and next buttons, plus J and K when not typing */
export function QueueNav({ id }: { id: string }) {
  const router = useRouter();
  const { previous, next } = useQueueNeighbours(id);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.tagName === "SELECT" || target.isContentEditable)) return;
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (event.key === "j" && next) router.push(next);
      if (event.key === "k" && previous) router.push(previous);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [next, previous, router]);

  return (
    <div className="flex gap-2">
      <Button size="sm" variant="ghost" disabled={!previous} onClick={() => previous && router.push(previous)} title="Previous (K)">
        Previous
      </Button>
      <Button size="sm" variant="secondary" disabled={!next} onClick={() => next && router.push(next)} title="Next (J)">
        Next
      </Button>
    </div>
  );
}
