"use client";

import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { QuestionBank } from "@/components/admin/QuestionBank";
import { Card, ErrorState, PageLoader } from "@/components/ui";
import { getLevel, type LearnerLevel } from "@/lib/api/learner-levels";

export default function LevelQuestionsPage() {
  const { levelId } = useParams<{ levelId: string }>();
  const [level, setLevel] = useState<LearnerLevel | null>(null);
  const [failed, setFailed] = useState(false);

  const load = useCallback(async () => {
    try {
      setLevel(await getLevel(levelId));
    } catch {
      setFailed(true);
    }
  }, [levelId]);

  useEffect(() => {
    load();
  }, [load]);

  if (failed) {
    return (
      <Card>
        <ErrorState
          title="This level didn't load"
          onRetry={() => {
            setFailed(false);
            load();
          }}
        />
      </Card>
    );
  }

  if (!level) return <PageLoader />;

  return (
    <QuestionBank
      ownerId={levelId}
      back={{ href: "/admin/levels", label: "Levels" }}
      title={`${level.name} placement questions`}
      description={level.description}
      aiSubject={`the ${level.name} level`}
      emptyDescription="Placement questions help place new learners at the right level. Add them yourself or generate them with AI."
    />
  );
}
