"use client";

import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Button, Field, Input, useErrorDialog } from "@/components/ui";
import { Dialog } from "@/components/ui/Dialog";
import { SelectInput } from "@/components/ui/SelectInput";
import { TextArea } from "@/components/ui/TextArea";
import {
  createClassSession,
  dayKey,
  SESSION_MODE_LABELS,
  timeInput,
  updateClassSession,
  type ClassSession,
  type ClassSessionDetail,
  type ManageableCohort,
  type SessionMode,
} from "@/lib/api/class-sessions";
import { courseProgramme, getCourses, type Course } from "@/lib/api/courses";

function programmeIdOf(cohort?: ManageableCohort | null): string {
  if (!cohort) return "";
  return typeof cohort.programmeId === "object" ? cohort.programmeId._id : cohort.programmeId;
}

function toIso(date: string, time: string): string {
  return new Date(`${date}T${time}`).toISOString();
}

export function ClassSessionDialog({
  session,
  cohorts,
  defaultCohortId,
  onClose,
  onSaved,
}: {
  session?: ClassSession | null;
  cohorts: ManageableCohort[];
  defaultCohortId?: string;
  onClose: () => void;
  onSaved: (detail: ClassSessionDetail) => void;
}) {
  const showError = useErrorDialog();
  const editing = Boolean(session);
  const sessionCohortId = session ? (typeof session.cohortId === "object" ? session.cohortId._id : session.cohortId) : "";

  const [cohortId, setCohortId] = useState(sessionCohortId || defaultCohortId || cohorts[0]?._id || "");
  const cohort = cohorts.find((item) => item._id === cohortId) ?? null;

  const [title, setTitle] = useState(session?.title ?? "");
  const [courseId, setCourseId] = useState(session?.courseId ? (typeof session.courseId === "object" ? session.courseId._id : session.courseId) : "");
  const [date, setDate] = useState(session ? dayKey(session.startsAt) : dayKey(new Date().toISOString()));
  const [start, setStart] = useState(session ? timeInput(session.startsAt) : "18:00");
  const [end, setEnd] = useState(session ? timeInput(session.endsAt) : "20:00");
  const [mode, setMode] = useState<SessionMode>(session?.mode ?? cohort?.mode ?? "online");
  const [meetingUrl, setMeetingUrl] = useState(session?.meetingUrl ?? "");
  const [venue, setVenue] = useState(session?.venue ?? cohort?.venue ?? "");
  const [materialsUrl, setMaterialsUrl] = useState(session?.materialsUrl ?? "");
  const [recordingUrl, setRecordingUrl] = useState(session?.recordingUrl ?? "");
  const [description, setDescription] = useState(session?.description ?? "");
  const [courses, setCourses] = useState<Course[]>([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getCourses()
      .then(setCourses)
      .catch(() => setCourses([]));
  }, []);

  const programmeCourses = courses.filter((course) => courseProgramme(course)?._id === programmeIdOf(cohort));

  async function submit(event: FormEvent) {
    event.preventDefault();
    const startsAt = toIso(date, start);
    const endsAt = toIso(date, end);
    setSaving(true);
    try {
      const common = {
        title: title.trim(),
        courseId: courseId || null,
        startsAt,
        endsAt,
        mode,
        meetingUrl: meetingUrl.trim(),
        venue: venue.trim(),
        materialsUrl: materialsUrl.trim(),
        description: description.trim(),
      };
      const saved = session
        ? await updateClassSession(session._id, { ...common, recordingUrl: recordingUrl.trim() })
        : await createClassSession({ ...common, cohortId });
      toast.success(session ? "Class saved" : "Class scheduled");
      onSaved(saved);
    } catch (error) {
      showError({ title: session ? "The class wasn't saved" : "The class wasn't scheduled", error });
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog open onClose={onClose} title={editing ? "Edit class" : "Schedule a class"}>
      <form onSubmit={submit} className="space-y-5">
        {!editing && (
          <Field label="Cohort" htmlFor="class-cohort">
            <SelectInput
              id="class-cohort"
              value={cohortId}
              onChange={(event) => {
                setCohortId(event.target.value);
                setCourseId("");
              }}
            >
              {cohorts.map((item) => (
                <option key={item._id} value={item._id}>
                  {item.name}
                  {typeof item.programmeId === "object" ? `, ${item.programmeId.title}` : ""}
                </option>
              ))}
            </SelectInput>
          </Field>
        )}

        <Field label="Title" htmlFor="class-title">
          <Input id="class-title" required placeholder="Python basics, live session" value={title} onChange={(event) => setTitle(event.target.value)} />
        </Field>

        {programmeCourses.length > 0 && (
          <Field label="Course (optional)" htmlFor="class-course">
            <SelectInput id="class-course" value={courseId} onChange={(event) => setCourseId(event.target.value)}>
              <option value="">Not tied to one course</option>
              {programmeCourses.map((course) => (
                <option key={course._id} value={course._id}>
                  {course.title}
                </option>
              ))}
            </SelectInput>
          </Field>
        )}

        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Date" htmlFor="class-date">
            <Input id="class-date" type="date" required value={date} onChange={(event) => setDate(event.target.value)} />
          </Field>
          <Field label="Starts" htmlFor="class-start">
            <Input id="class-start" type="time" required value={start} onChange={(event) => setStart(event.target.value)} />
          </Field>
          <Field label="Ends" htmlFor="class-end">
            <Input id="class-end" type="time" required value={end} onChange={(event) => setEnd(event.target.value)} />
          </Field>
        </div>

        <Field label="Mode" htmlFor="class-mode">
          <SelectInput id="class-mode" value={mode} onChange={(event) => setMode(event.target.value as SessionMode)}>
            {(Object.keys(SESSION_MODE_LABELS) as SessionMode[]).map((option) => (
              <option key={option} value={option}>
                {SESSION_MODE_LABELS[option]}
              </option>
            ))}
          </SelectInput>
        </Field>

        {mode !== "physical" && (
          <Field label="Meeting link" htmlFor="class-meeting">
            <Input id="class-meeting" type="url" placeholder="https://meet.google.com/..." value={meetingUrl} onChange={(event) => setMeetingUrl(event.target.value)} />
          </Field>
        )}
        {mode !== "online" && (
          <Field label="Venue" htmlFor="class-venue">
            <Input id="class-venue" placeholder="Lab 2, 14 Admiralty Way, Lekki" value={venue} onChange={(event) => setVenue(event.target.value)} />
          </Field>
        )}

        <Field label="Slides or notes link (optional)" htmlFor="class-materials">
          <Input id="class-materials" type="url" placeholder="https://" value={materialsUrl} onChange={(event) => setMaterialsUrl(event.target.value)} />
        </Field>

        {editing && (
          <Field label="Recording link (add after the class)" htmlFor="class-recording">
            <Input id="class-recording" type="url" placeholder="https://" value={recordingUrl} onChange={(event) => setRecordingUrl(event.target.value)} />
          </Field>
        )}

        <Field label="What to prepare (optional)" htmlFor="class-description">
          <TextArea id="class-description" rows={3} value={description} onChange={(event) => setDescription(event.target.value)} />
        </Field>

        <div className="flex justify-end gap-2">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={saving} disabled={!title.trim() || !cohortId || !date || !start || !end}>
            {editing ? "Save class" : "Schedule class"}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
