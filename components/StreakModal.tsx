"use client";

import { Button, ButtonLink } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { Flame } from "@/components/ui/icons";
import { plural } from "@/lib/utils";
import { useStreak } from "./StreakContext";

function streakCopy(count: number) {
  if (count <= 0) {
    return {
      title: "Start your streak",
      message: "Visit on consecutive days to build a streak. Today counts as soon as you sign in.",
    };
  }
  if (count === 1) return { title: "Your streak has started", message: "Come back tomorrow to make it two days in a row." };
  if (count < 7) return { title: `${count}-day streak`, message: "Keep it going. A little learning every day builds the habit." };
  if (count < 14) return { title: `${count}-day streak`, message: "More than a week in a row. Your daily practice is adding up." };
  return { title: `${count}-day streak`, message: "Two weeks or more without a break. Keep the run going." };
}

export default function StreakModal() {
  const { streak, isModalOpen, setIsModalOpen } = useStreak();
  const count = streak?.streakCount ?? 0;
  const best = Math.max(streak?.longestStreak ?? 0, count);
  const copy = streakCopy(count);
  const close = () => setIsModalOpen(false);

  return (
    <Dialog
      open={isModalOpen && streak !== null}
      onClose={close}
      size="sm"
      title={copy.title}
      footer={
        <>
          <Button variant="secondary" onClick={close}>
            Close
          </Button>
          <ButtonLink href="/dashboard" onClick={close} data-autofocus="">
            Continue learning
          </ButtonLink>
        </>
      }
    >
      <p className="text-sm text-muted-foreground">{copy.message}</p>
      <dl className="mt-5 grid grid-cols-2 gap-3">
        <div className="rounded-md border border-border p-4">
          <dt className="flex items-center gap-1.5 text-sm text-muted-foreground">
            <Flame className="text-primary" />
            Current
          </dt>
          <dd className="mt-1 text-xl font-semibold tabular-nums text-foreground">{plural(count, "day")}</dd>
        </div>
        <div className="rounded-md border border-border p-4">
          <dt className="text-sm text-muted-foreground">Best</dt>
          <dd className="mt-1 text-xl font-semibold tabular-nums text-foreground">{plural(best, "day")}</dd>
        </div>
      </dl>
    </Dialog>
  );
}
