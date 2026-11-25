"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { Badge, Button, Card, CardHeader, ErrorState, PageHeader, PageLoader, useErrorDialog } from "@/components/ui";
import { ChevronLeft } from "@/components/ui/icons";
import { MarkdownEditor } from "@/components/admin/MarkdownEditor";
import { ActivitySettingsCard } from "@/components/admin/activity/ActivitySettingsCard";
import { QuestionsEditor } from "@/components/admin/activity/QuestionsEditor";
import { RubricEditor } from "@/components/admin/activity/RubricEditor";
import {
  ACTIVITY_KIND_LABELS,
  CATEGORY_LABELS,
  deleteActivity,
  getActivity,
  getCourseSections,
  isQuestionActivity,
  scheduleSummary,
  togglePublishActivity,
  updateActivity,
  type Activity,
  type CourseSection,
} from "@/lib/api/activities";
import { request } from "@/lib/api/http";

export default function ActivityEditorPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const showError = useErrorDialog();
  const [activity, setActivity] = useState<Activity | null>(null);
  const [sections, setSections] = useState<CourseSection[]>([]);
  const [failed, setFailed] = useState(false);
  const [instructions, setInstructions] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const load = useCallback(async () => {
    try {
      const data = await getActivity(id);
      setActivity(data);
      setInstructions(data.instructions);
      setSections([...(await getCourseSections(data.courseId))].sort((a, b) => a.order - b.order));
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  if (failed) {
    return (
      <Card>
        <ErrorState title="This activity didn't load" onRetry={load} />
      </Card>
    );
  }
  if (!activity) return <PageLoader />;

  async function run(key: string, action: () => Promise<void>) {
    setBusy(key);
    try {
      await action();
    } catch (error) {
      showError({ title: "That didn't work", error });
    } finally {
      setBusy(null);
    }
  }

  const questionKind = isQuestionActivity(activity.kind);
  const backHref = `/admin/assessments/${activity.courseId}`;

  return (
    <>
      <Link href={backHref} className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
        <ChevronLeft className="size-4" />
        Back to the course&apos;s assessments
      </Link>
      <PageHeader
        title={activity.title}
        description={`${ACTIVITY_KIND_LABELS[activity.kind]}, ${activity.maxPoints} marks, counts towards ${CATEGORY_LABELS[activity.category].toLowerCase()}. ${scheduleSummary(activity)}.`}
        actions={
          <>
            {activity.holdGrades && (
              <Button
                variant="secondary"
                loading={busy === "release"}
                onClick={() =>
                  run("release", async () => {
                    const result = await request<{ released: number }>(`/api/admin/grading/activities/${activity._id}/release`, { method: "POST" });
                    toast.success(result.released ? `${result.released} grade${result.released === 1 ? "" : "s"} released` : "No held grades to release");
                  })
                }
              >
                Release held grades
              </Button>
            )}
            <Button
              variant={activity.isPublished ? "secondary" : "primary"}
              loading={busy === "publish"}
              onClick={() =>
                run("publish", async () => {
                  const updated = await togglePublishActivity(activity._id);
                  setActivity(updated);
                  toast.success(updated.isPublished ? "Published. Learners can see it." : "Moved back to draft");
                })
              }
            >
              {activity.isPublished ? "Unpublish" : "Publish"}
            </Button>
          </>
        }
      />
      <div className="mb-6 flex flex-wrap gap-2">
        {activity.isPublished ? (
          <Badge tone="success" dot>
            Published
          </Badge>
        ) : (
          <Badge dot>Draft</Badge>
        )}
        {activity.isRequired && <Badge>Required</Badge>}
        {activity.holdGrades && <Badge tone="warning">Grades held</Badge>}
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start">
        <div className="space-y-6">
          <Card>
            <CardHeader
              title="Instructions"
              description={questionKind ? "Shown before learners start." : "What to do, what to hand in, and how it will be marked."}
            />
            <div className="mt-4 space-y-3">
              <MarkdownEditor value={instructions} onChange={(value: string) => setInstructions(value ?? "")} />
              {instructions !== activity.instructions && (
                <div className="flex justify-end">
                  <Button
                    loading={busy === "instructions"}
                    onClick={() =>
                      run("instructions", async () => {
                        setActivity(await updateActivity(activity._id, { instructions }));
                        toast.success("Instructions saved");
                      })
                    }
                  >
                    Save instructions
                  </Button>
                </div>
              )}
            </div>
          </Card>

          {questionKind ? (
            <QuestionsEditor activity={activity} onChange={setActivity} />
          ) : (
            <RubricEditor key={activity.updatedAt} activity={activity} onChange={setActivity} />
          )}
        </div>

        <div className="space-y-6">
          <ActivitySettingsCard key={activity.updatedAt} activity={activity} sections={sections} onSaved={setActivity} />

          <div className="border-t border-border pt-4">
            {confirmDelete ? (
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">Delete this activity? Activities learners have taken can only be unpublished.</p>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="secondary"
                    className="text-danger"
                    loading={busy === "delete"}
                    onClick={() =>
                      run("delete", async () => {
                        await deleteActivity(activity._id);
                        toast.success("Activity deleted");
                        router.push(backHref);
                      }).then(() => setConfirmDelete(false))
                    }
                  >
                    Delete activity
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => setConfirmDelete(false)}>
                    Keep it
                  </Button>
                </div>
              </div>
            ) : (
              <Button size="sm" variant="ghost" className="text-danger" onClick={() => setConfirmDelete(true)}>
                Delete activity
              </Button>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
