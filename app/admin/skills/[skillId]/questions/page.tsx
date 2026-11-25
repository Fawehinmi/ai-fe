"use client";

import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { QuestionBank } from "@/components/admin/QuestionBank";
import { Badge, Card, ErrorState, PageLoader } from "@/components/ui";
import { getSkill, type Skill } from "@/lib/api/skills";

export default function SkillQuestionsPage() {
  const { skillId } = useParams<{ skillId: string }>();
  const [skill, setSkill] = useState<Skill | null>(null);
  const [failed, setFailed] = useState(false);

  const load = useCallback(async () => {
    try {
      setSkill(await getSkill(skillId));
    } catch {
      setFailed(true);
    }
  }, [skillId]);

  useEffect(() => {
    load();
  }, [load]);

  if (failed) {
    return (
      <Card>
        <ErrorState
          title="This skill didn't load"
          onRetry={() => {
            setFailed(false);
            load();
          }}
        />
      </Card>
    );
  }

  if (!skill) return <PageLoader />;

  return (
    <QuestionBank
      ownerId={skillId}
      back={{ href: "/admin/skills", label: "Skills" }}
      title={`${skill.name} pre-test questions`}
      description={skill.description}
      meta={skill.category ? <Badge tone="primary">{skill.category}</Badge> : null}
      aiSubject={`the ${skill.name} skill`}
      emptyDescription="Learners answer these during onboarding to prove they already have this skill and unlock courses that need it."
    />
  );
}
