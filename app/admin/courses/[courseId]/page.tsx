"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import { SortableContext, arrayMove, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { FileDrop } from "@/components/admin/FileDrop";
import { CourseThumb } from "@/components/courses/CourseThumb";
import {
  Badge,
  Button,
  ButtonLink,
  Card,
  Dialog,
  EmptyState,
  ErrorState,
  Field,
  IconButton,
  Input,
  PageHeader,
  PageLoader,
  Select,
  Textarea,
  iconButtonClasses,
  useConfirm,
  useErrorDialog,
} from "@/components/ui";
import { ChevronRight, FileText, GripVertical, Layers, Paperclip, Pencil, PlayCircle, Plus, Trash } from "@/components/ui/icons";
import { getCourse, toggleCoursePublish, updateCourse, uploadCourseThumbnail, type Course } from "@/lib/api/courses";
import { getLevels, type LearnerLevel } from "@/lib/api/learner-levels";
import { deleteLesson, getLessons, reorderLessons, updateLesson, type Lesson } from "@/lib/api/lessons";
import { createSection, deleteSection, getSections, reorderSections, updateSection, type Section } from "@/lib/api/sections";
import { cn, plural, refField, refId } from "@/lib/utils";

const typeIcons = { video: PlayCircle, text: FileText, file: Paperclip };
const typeLabels = { video: "Video", text: "Reading", file: "File" };

export default function CourseBuilderPage() {
  const { courseId } = useParams() as { courseId: string };
  const confirm = useConfirm();
  const showError = useErrorDialog();

  const [course, setCourse] = useState<Course | null>(null);
  const [levels, setLevels] = useState<LearnerLevel[]>([]);
  const [sections, setSections] = useState<Section[]>([]);
  const [lessonsMap, setLessonsMap] = useState<Record<string, Lesson[]>>({});
  const [failed, setFailed] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [newSectionTitle, setNewSectionTitle] = useState("");
  const [addingSection, setAddingSection] = useState(false);

  const [detailsOpen, setDetailsOpen] = useState(false);
  const [details, setDetails] = useState({ title: "", description: "", levelId: "", order: "1" });
  const [thumbFile, setThumbFile] = useState<File | null>(null);
  const [thumbPreview, setThumbPreview] = useState("");
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [savingDetails, setSavingDetails] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const load = useCallback(async () => {
    try {
      const [courseData, sectionList, levelList] = await Promise.all([getCourse(courseId), getSections(courseId), getLevels()]);
      const sorted = [...sectionList].sort((a, b) => a.order - b.order);
      const lessonLists = await Promise.all(sorted.map((section) => getLessons(section._id)));
      setCourse(courseData);
      setLevels(levelList);
      setSections(sorted);
      setLessonsMap(Object.fromEntries(sorted.map((section, index) => [section._id, [...lessonLists[index]].sort((a, b) => a.order - b.order)])));
    } catch {
      setFailed(true);
    }
  }, [courseId]);

  useEffect(() => {
    load();
  }, [load]);

  if (failed) {
    return (
      <Card>
        <ErrorState
          title="This course didn't load"
          onRetry={() => {
            setFailed(false);
            load();
          }}
        />
      </Card>
    );
  }

  if (!course) return <PageLoader />;

  const allLessons = Object.values(lessonsMap).flat();
  const liveLessons = allLessons.filter((lesson) => lesson.isPublished).length;
  const levelName = refField(course.levelId, "name") ?? levels.find((level) => level._id === refId(course.levelId))?.name ?? "No level";

  function openDetails() {
    if (!course) return;
    setDetails({ title: course.title, description: course.description ?? "", levelId: refId(course.levelId), order: String(course.order) });
    setThumbFile(null);
    setThumbPreview(course.thumbnail ?? "");
    setUploadProgress(null);
    setDetailsOpen(true);
  }

  async function saveDetails(event: FormEvent) {
    event.preventDefault();
    if (!course) return;
    setSavingDetails(true);
    try {
      if (thumbFile) {
        setUploadProgress(0);
        await uploadCourseThumbnail(course._id, thumbFile, setUploadProgress);
      }
      const updated = await updateCourse(course._id, {
        title: details.title.trim(),
        description: details.description.trim() || undefined,
        levelId: details.levelId,
        order: parseInt(details.order, 10) || course.order,
      });
      setCourse(updated);
      setDetailsOpen(false);
      toast.success("Course details saved");
    } catch (error) {
      showError({ title: "The course details weren't saved", error });
    } finally {
      setSavingDetails(false);
      setUploadProgress(null);
    }
  }

  async function togglePublish() {
    if (!course) return;
    if (course.isPublished) {
      const confirmed = await confirm({
        title: `Unpublish ${course.title}?`,
        description: "Learners won't be able to find or enroll in it until you publish it again.",
        confirmLabel: "Unpublish",
      });
      if (!confirmed) return;
    }
    setPublishing(true);
    try {
      const updated = await toggleCoursePublish(course._id);
      setCourse(updated);
      toast.success(updated.isPublished ? "Course published" : "Course unpublished");
    } catch (error) {
      showError({ title: course.isPublished ? "The course wasn't unpublished" : "The course wasn't published", error });
    } finally {
      setPublishing(false);
    }
  }

  async function addSection(event: FormEvent) {
    event.preventDefault();
    const title = newSectionTitle.trim();
    if (!title) return;
    setAddingSection(true);
    try {
      const section = await createSection(courseId, { title, order: sections.length + 1 });
      setSections((current) => [...current, section]);
      setLessonsMap((current) => ({ ...current, [section._id]: [] }));
      setNewSectionTitle("");
      toast.success("Section added");
    } catch (error) {
      showError({ title: "The section wasn't added", error });
    } finally {
      setAddingSection(false);
    }
  }

  async function renameSection(section: Section, title: string) {
    try {
      const updated = await updateSection(section._id, { title });
      setSections((current) => current.map((item) => (item._id === section._id ? updated : item)));
      toast.success("Section renamed");
    } catch (error) {
      showError({ title: "The section wasn't renamed", error });
    }
  }

  async function removeSection(section: Section) {
    const count = lessonsMap[section._id]?.length ?? 0;
    const confirmed = await confirm({
      title: `Delete ${section.title}?`,
      description: count > 0 ? `Its ${plural(count, "lesson")} will be deleted too. This can't be undone.` : "This can't be undone.",
      confirmLabel: "Delete section",
      tone: "danger",
    });
    if (!confirmed) return;
    try {
      await deleteSection(section._id);
      setSections((current) => current.filter((item) => item._id !== section._id));
      setLessonsMap((current) => {
        const next = { ...current };
        delete next[section._id];
        return next;
      });
      toast.success("Section deleted");
    } catch (error) {
      showError({ title: "The section wasn't deleted", error });
    }
  }

  async function handleSectionDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const previous = sections;
    const reordered = arrayMove(
      sections,
      sections.findIndex((item) => item._id === active.id),
      sections.findIndex((item) => item._id === over.id)
    );
    setSections(reordered);
    try {
      await reorderSections(courseId, reordered.map((item, index) => ({ id: item._id, order: index + 1 })));
    } catch (error) {
      setSections(previous);
      showError({ title: "The new section order wasn't saved", error });
    }
  }

  async function renameLesson(sectionId: string, lesson: Lesson, title: string) {
    try {
      const updated = await updateLesson(lesson._id, { title });
      setLessonsMap((current) => ({ ...current, [sectionId]: current[sectionId].map((item) => (item._id === updated._id ? updated : item)) }));
      toast.success("Lesson renamed");
    } catch (error) {
      showError({ title: "The lesson wasn't renamed", error });
    }
  }

  async function removeLesson(sectionId: string, lesson: Lesson) {
    const confirmed = await confirm({
      title: `Delete ${lesson.title}?`,
      description: "Its content and quiz are deleted too. This can't be undone.",
      confirmLabel: "Delete lesson",
      tone: "danger",
    });
    if (!confirmed) return;
    try {
      await deleteLesson(lesson._id);
      setLessonsMap((current) => ({ ...current, [sectionId]: current[sectionId].filter((item) => item._id !== lesson._id) }));
      toast.success("Lesson deleted");
    } catch (error) {
      showError({ title: "The lesson wasn't deleted", error });
    }
  }

  async function handleLessonDragEnd(sectionId: string, event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const previous = lessonsMap[sectionId] ?? [];
    const reordered = arrayMove(
      previous,
      previous.findIndex((item) => item._id === active.id),
      previous.findIndex((item) => item._id === over.id)
    );
    setLessonsMap((current) => ({ ...current, [sectionId]: reordered }));
    try {
      await reorderLessons(sectionId, reordered.map((item, index) => ({ id: item._id, order: index + 1 })));
    } catch (error) {
      setLessonsMap((current) => ({ ...current, [sectionId]: previous }));
      showError({ title: "The new lesson order wasn't saved", error });
    }
  }

  return (
    <>
      <PageHeader
        back={{ href: "/admin/courses", label: "Courses" }}
        title={course.title}
        description={course.description}
        meta={
          <>
            <Badge>{levelName}</Badge>
            <Badge tone={course.isPublished ? "success" : "neutral"} dot>
              {course.isPublished ? "Published" : "Draft"}
            </Badge>
            <span className="text-sm text-muted-foreground">
              {plural(sections.length, "section")}, {liveLessons} of {plural(allLessons.length, "lesson")} live
            </span>
          </>
        }
        actions={
          <>
            <Button variant="secondary" icon={<Pencil />} onClick={openDetails}>
              Edit details
            </Button>
            <Button variant={course.isPublished ? "secondary" : "primary"} loading={publishing} onClick={togglePublish}>
              {course.isPublished ? "Unpublish" : "Publish course"}
            </Button>
          </>
        }
      />

      <section aria-labelledby="curriculum-heading">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="curriculum-heading" className="text-lg font-semibold text-foreground">
            Curriculum
          </h2>
          <p className="text-sm text-muted-foreground">Drag the handle to reorder sections and lessons.</p>
        </div>

        <div className="mt-4">
          {sections.length === 0 ? (
            <EmptyState bordered icon={<Layers className="size-5" />} title="No sections yet" description="Add your first section below, then add lessons to it." />
          ) : (
            <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleSectionDragEnd}>
              <SortableContext items={sections.map((section) => section._id)} strategy={verticalListSortingStrategy}>
                <ol className="space-y-4">
                  {sections.map((section) => (
                    <SortableSection
                      key={section._id}
                      courseId={courseId}
                      section={section}
                      lessons={lessonsMap[section._id] ?? []}
                      onRename={(title) => renameSection(section, title)}
                      onDelete={() => removeSection(section)}
                      onRenameLesson={(lesson, title) => renameLesson(section._id, lesson, title)}
                      onDeleteLesson={(lesson) => removeLesson(section._id, lesson)}
                      onLessonDragEnd={(event) => handleLessonDragEnd(section._id, event)}
                    />
                  ))}
                </ol>
              </SortableContext>
            </DndContext>
          )}
        </div>

        <form onSubmit={addSection} className="mt-4 flex flex-col gap-3 rounded-lg border border-dashed border-border-strong p-4 sm:flex-row">
          <div className="flex-1">
            <Input
              aria-label="New section title"
              placeholder="New section title, for example Introduction"
              value={newSectionTitle}
              onChange={(event) => setNewSectionTitle(event.target.value)}
            />
          </div>
          <Button type="submit" variant="secondary" icon={<Plus />} loading={addingSection} disabled={!newSectionTitle.trim()}>
            Add section
          </Button>
        </form>
      </section>

      <Dialog
        open={detailsOpen}
        onClose={() => setDetailsOpen(false)}
        dismissible={!savingDetails}
        size="lg"
        title="Course details"
        footer={
          <>
            <Button variant="secondary" onClick={() => setDetailsOpen(false)} disabled={savingDetails}>
              Cancel
            </Button>
            <Button type="submit" form="course-details-form" loading={savingDetails}>
              Save changes
            </Button>
          </>
        }
      >
        <form id="course-details-form" onSubmit={saveDetails} className="space-y-5">
          <Field label="Thumbnail">
            {thumbPreview && <CourseThumb src={thumbPreview} alt="Thumbnail preview" className="mb-3 aspect-video w-full rounded-md border border-border" />}
            <FileDrop
              accept="image/*"
              disabled={savingDetails}
              progress={uploadProgress}
              selectedName={thumbFile?.name}
              selectedSize={thumbFile?.size}
              title={thumbPreview ? "Replace the thumbnail" : "Upload a thumbnail"}
              hint="PNG or JPG. A 16:9 image works best."
              onSelect={(file) => {
                setThumbFile(file);
                setThumbPreview(URL.createObjectURL(file));
              }}
            />
          </Field>
          <Field label="Title" htmlFor="details-title">
            <Input
              id="details-title"
              required
              value={details.title}
              onChange={(event) => setDetails((current) => ({ ...current, title: event.target.value }))}
            />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Level" htmlFor="details-level">
              <Select
                id="details-level"
                value={details.levelId}
                onChange={(event) => setDetails((current) => ({ ...current, levelId: event.target.value }))}
              >
                {levels.map((level) => (
                  <option key={level._id} value={level._id}>
                    {level.name}
                    {level.isActive ? "" : " (inactive)"}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Display order" htmlFor="details-order">
              <Input
                id="details-order"
                type="number"
                min={1}
                value={details.order}
                onChange={(event) => setDetails((current) => ({ ...current, order: event.target.value }))}
              />
            </Field>
          </div>
          <Field label="Description" htmlFor="details-description" optional>
            <Textarea
              id="details-description"
              rows={3}
              value={details.description}
              onChange={(event) => setDetails((current) => ({ ...current, description: event.target.value }))}
            />
          </Field>
        </form>
      </Dialog>
    </>
  );
}

interface SortableSectionProps {
  courseId: string;
  section: Section;
  lessons: Lesson[];
  onRename: (title: string) => void;
  onDelete: () => void;
  onRenameLesson: (lesson: Lesson, title: string) => void;
  onDeleteLesson: (lesson: Lesson) => void;
  onLessonDragEnd: (event: DragEndEvent) => void;
}

function SortableSection({ courseId, section, lessons, onRename, onDelete, onRenameLesson, onDeleteLesson, onLessonDragEnd }: SortableSectionProps) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({ id: section._id });
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={cn("rounded-lg border bg-surface", isDragging ? "relative z-10 border-primary shadow-overlay" : "border-border")}
    >
      <div className="flex items-center gap-2 border-b border-border px-3 py-2.5">
        <button
          type="button"
          ref={setActivatorNodeRef}
          {...attributes}
          {...listeners}
          aria-label={`Reorder section ${section.title}`}
          className="cursor-grab touch-none rounded-md p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground active:cursor-grabbing"
        >
          <GripVertical />
        </button>
        <InlineTitle value={section.title} label={`section ${section.title}`} onSave={onRename} className="font-semibold text-foreground" />
        <span className="hidden shrink-0 text-sm text-muted-foreground sm:inline">{plural(lessons.length, "lesson")}</span>
        <IconButton size="sm" variant="danger-ghost" label={`Delete section ${section.title}`} icon={<Trash />} onClick={onDelete} />
      </div>

      <div className="p-3">
        {lessons.length === 0 ? (
          <p className="px-2 py-2 text-sm text-muted-foreground">No lessons in this section yet.</p>
        ) : (
          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onLessonDragEnd}>
            <SortableContext items={lessons.map((lesson) => lesson._id)} strategy={verticalListSortingStrategy}>
              <ul className="space-y-1.5">
                {lessons.map((lesson) => (
                  <SortableLesson
                    key={lesson._id}
                    lesson={lesson}
                    onRename={(title) => onRenameLesson(lesson, title)}
                    onDelete={() => onDeleteLesson(lesson)}
                  />
                ))}
              </ul>
            </SortableContext>
          </DndContext>
        )}
        <ButtonLink href={`/admin/courses/${courseId}/sections/${section._id}/lessons/new`} variant="ghost" size="sm" icon={<Plus />} className="mt-2">
          Add lesson
        </ButtonLink>
      </div>
    </li>
  );
}

function SortableLesson({ lesson, onRename, onDelete }: { lesson: Lesson; onRename: (title: string) => void; onDelete: () => void }) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({ id: lesson._id });
  const Icon = typeIcons[lesson.contentType] ?? FileText;

  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={cn(
        "flex items-center gap-2 rounded-md border px-2 py-1.5",
        isDragging ? "relative z-10 border-primary bg-surface shadow-overlay" : "border-border bg-background"
      )}
    >
      <button
        type="button"
        ref={setActivatorNodeRef}
        {...attributes}
        {...listeners}
        aria-label={`Reorder lesson ${lesson.title}`}
        className="cursor-grab touch-none rounded-md p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground active:cursor-grabbing"
      >
        <GripVertical />
      </button>
      <Icon className="text-muted-foreground" />
      <span className="sr-only">{typeLabels[lesson.contentType] ?? "Lesson"}</span>
      <InlineTitle value={lesson.title} label={`lesson ${lesson.title}`} href={`/admin/lessons/${lesson._id}`} onSave={onRename} className="text-sm font-medium text-foreground" />
      <div className="flex shrink-0 items-center gap-1.5">
        {lesson.isFree && (
          <Badge tone="success" className="hidden sm:inline-flex">
            Free preview
          </Badge>
        )}
        <Badge tone={lesson.isPublished ? "success" : "neutral"} dot>
          {lesson.isPublished ? "Live" : "Draft"}
        </Badge>
      </div>
      <Link href={`/admin/lessons/${lesson._id}`} aria-label={`Edit ${lesson.title}`} title="Edit lesson" className={iconButtonClasses({ size: "sm" })}>
        <ChevronRight />
      </Link>
      <IconButton size="sm" variant="danger-ghost" label={`Delete ${lesson.title}`} icon={<Trash />} onClick={onDelete} />
    </li>
  );
}

interface InlineTitleProps {
  value: string;
  label: string;
  href?: string;
  onSave: (title: string) => void;
  className?: string;
}

/** Shows a title with a rename button. Enter saves, Esc cancels. */
function InlineTitle({ value, label, href, onSave, className }: InlineTitleProps) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);

  function commit() {
    const next = draft.trim();
    setEditing(false);
    if (next && next !== value) onSave(next);
  }

  if (editing) {
    return (
      <form
        className="flex min-w-0 flex-1 items-center gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          commit();
        }}
      >
        <div className="min-w-0 flex-1">
          <Input
            size="sm"
            autoFocus
            aria-label={`New name for ${label}`}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Escape") {
                event.preventDefault();
                setEditing(false);
              }
            }}
          />
        </div>
        <Button type="submit" size="sm">
          Save
        </Button>
        <Button size="sm" variant="ghost" onClick={() => setEditing(false)}>
          Cancel
        </Button>
      </form>
    );
  }

  return (
    <div className="flex min-w-0 flex-1 items-center gap-1">
      {href ? (
        <Link href={href} className={cn("truncate hover:text-primary", className)}>
          {value}
        </Link>
      ) : (
        <span className={cn("truncate", className)}>{value}</span>
      )}
      <IconButton
        size="sm"
        label={`Rename ${label}`}
        icon={<Pencil className="size-3.5" />}
        onClick={() => {
          setDraft(value);
          setEditing(true);
        }}
      />
    </div>
  );
}
