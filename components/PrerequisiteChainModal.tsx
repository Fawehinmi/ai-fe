"use client";

import { useCallback, useEffect, useState } from "react";
import { Alert, Button, ButtonLink, Dialog, ErrorState, PathStep, PathSteps, Spinner } from "@/components/ui";
import { getCoursePrerequisites, type PrerequisiteChainResult } from "@/lib/api/student";

interface Props {
  courseId: string;
  courseTitle: string;
  isOpen: boolean;
  onClose: () => void;
}

/** Shows the shortest sequence of courses that unlocks a locked course. */
export default function PrerequisiteChainModal({ courseId, courseTitle, isOpen, onClose }: Props) {
  const [data, setData] = useState<PrerequisiteChainResult | null>(null);
  const [failed, setFailed] = useState(false);

  const load = useCallback(async () => {
    setFailed(false);
    setData(null);
    try {
      setData(await getCoursePrerequisites(courseId));
    } catch {
      setFailed(true);
    }
  }, [courseId]);

  useEffect(() => {
    if (isOpen && courseId) load();
  }, [isOpen, courseId, load]);

  return (
    <Dialog
      open={isOpen}
      onClose={onClose}
      size="lg"
      title={`How to unlock ${courseTitle}`}
      description="Complete these courses in order. Each one teaches skills this course needs."
      footer={
        <Button variant="secondary" onClick={onClose}>
          Close
        </Button>
      }
    >
      {failed ? (
        <ErrorState title="The path didn't load" onRetry={load} />
      ) : !data ? (
        <div role="status" className="flex items-center justify-center gap-2 py-10 text-sm text-muted-foreground">
          <Spinner className="text-primary" />
          Finding the shortest path
        </div>
      ) : data.alreadyEligible ? (
        <Alert tone="success" title="You can enroll now">
          You already have every skill this course needs.
        </Alert>
      ) : data.chain.length === 0 ? (
        <Alert tone="info" title="No path available yet">
          No published course teaches the missing skills right now. Check back later.
        </Alert>
      ) : (
        <PathSteps label={`Courses to complete before ${courseTitle}`}>
          {data.chain.map((step, index) => (
            <PathStep key={step.course._id} status={index === 0 ? "current" : "upcoming"}>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                  <p className="font-medium leading-6 text-foreground">{step.course.title}</p>
                  <p className="mt-0.5 text-sm text-muted-foreground">Teaches {step.unlocksSkills.map((skill) => skill.name).join(", ")}</p>
                </div>
                <ButtonLink href={`/courses/${step.course._id}`} size="sm" variant="secondary" onClick={onClose}>
                  View course
                </ButtonLink>
              </div>
            </PathStep>
          ))}
          <PathStep status="goal">
            <p className="font-medium leading-6 text-foreground">{courseTitle}</p>
            <p className="mt-0.5 text-sm text-muted-foreground">Unlocked once you finish the courses above</p>
          </PathStep>
        </PathSteps>
      )}
    </Dialog>
  );
}
