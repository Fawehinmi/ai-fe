"use client";

import { useSession } from "next-auth/react";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import {
  Alert,
  Badge,
  Button,
  Card,
  Chip,
  EmptyState,
  ErrorState,
  Field,
  Input,
  PageHeader,
  PageLoader,
  Table,
  TBody,
  TD,
  TH,
  THead,
  TR,
  useErrorDialog,
} from "@/components/ui";
import { Avatar } from "@/components/ui/Avatar";
import { Dialog } from "@/components/ui/Dialog";
import { Mail, Search } from "@/components/ui/icons";
import { IdCard, UserPlus, Users as UsersIcon } from "@/components/ui/icons-extra";
import {
  displayName,
  getUser,
  inviteUser,
  issueStudentId,
  listUsers,
  updateUserProfile,
  updateUserRoles,
  updateUserStatus,
  type InviteResult,
  type UserDetail,
  type UserList,
  type UserSummary,
} from "@/lib/api/users";
import { ROLE_DESCRIPTIONS, ROLE_LABELS, ROLES, isStaff, rolesOf, sortRoles, type Role } from "@/lib/roles";
import { cn, formatDate } from "@/lib/utils";

const PAGE_SIZE = 25;
const ROLE_CHOICES: Role[] = [ROLES.STUDENT, ROLES.INSTRUCTOR, ROLES.COORDINATOR, ROLES.ADMIN, ROLES.SUPER_ADMIN];
const STAFF_CHOICES = ROLE_CHOICES.filter((role) => role !== ROLES.STUDENT);
const PRIVILEGED: Role[] = [ROLES.ADMIN, ROLES.SUPER_ADMIN];
const ROLE_PLURALS: Record<Role, string> = {
  STUDENT: "Learners",
  INSTRUCTOR: "Instructors",
  COORDINATOR: "Coordinators",
  ADMIN: "Admins",
  SUPER_ADMIN: "Super admins",
};

type StatusFilter = "all" | "active" | "inactive";

export default function PeoplePage() {
  const { data: session } = useSession();
  const actorIsSuper = rolesOf(session).includes(ROLES.SUPER_ADMIN);
  const actorEmail = session?.user?.email ?? null;

  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [role, setRole] = useState<Role | "all">("all");
  const [status, setStatus] = useState<StatusFilter>("all");
  const [page, setPage] = useState(1);
  const [data, setData] = useState<UserList | null>(null);
  const [failed, setFailed] = useState(false);
  const [managingId, setManagingId] = useState<string | null>(null);
  const [inviting, setInviting] = useState(false);

  // Search after the person stops typing
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const load = useCallback(async () => {
    try {
      const result = await listUsers({
        search: search || undefined,
        role: role === "all" ? undefined : role,
        status: status === "all" ? undefined : status,
        page,
        limit: PAGE_SIZE,
      });
      setData(result);
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }, [search, role, status, page]);

  useEffect(() => {
    load();
  }, [load]);

  function updateRow(updated: UserSummary) {
    setData((current) =>
      current ? { ...current, items: current.items.map((item) => (item._id === updated._id ? { ...item, ...updated } : item)) } : current
    );
  }

  const header = (
    <PageHeader
      title="People"
      description="Everyone on the platform. Invite staff, change roles and manage accounts."
      actions={
        <Button icon={<UserPlus />} onClick={() => setInviting(true)}>
          Invite staff
        </Button>
      }
    />
  );

  const filtersActive = Boolean(search) || role !== "all" || status !== "all";
  const total = data?.total ?? 0;
  const from = total === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const to = Math.min(page * PAGE_SIZE, total);
  const lastPage = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <>
      {header}

      <div className="mb-5 space-y-3">
        <Input
          type="search"
          aria-label="Search people"
          placeholder="Search by name, email or student ID"
          icon={<Search />}
          value={searchInput}
          onChange={(event) => setSearchInput(event.target.value)}
        />
        <div className="flex gap-2 overflow-x-auto pb-1">
          <Chip
            selected={role === "all"}
            onClick={() => {
              setRole("all");
              setPage(1);
            }}
          >
            Everyone
          </Chip>
          {ROLE_CHOICES.map((choice) => (
            <Chip
              key={choice}
              selected={role === choice}
              count={data?.roleCounts[choice] ?? 0}
              onClick={() => {
                setRole(choice);
                setPage(1);
              }}
            >
              {ROLE_PLURALS[choice]}
            </Chip>
          ))}
        </div>
        <div className="flex gap-2">
          {(
            [
              ["all", "Any status"],
              ["active", "Active"],
              ["inactive", "Deactivated"],
            ] as [StatusFilter, string][]
          ).map(([value, label]) => (
            <Chip
              key={value}
              selected={status === value}
              onClick={() => {
                setStatus(value);
                setPage(1);
              }}
            >
              {label}
            </Chip>
          ))}
        </div>
      </div>

      {failed ? (
        <Card>
          <ErrorState title="People didn't load" onRetry={load} />
        </Card>
      ) : !data ? (
        <PageLoader />
      ) : data.items.length === 0 ? (
        <Card>
          <EmptyState
            icon={<UsersIcon className="size-5" />}
            title={filtersActive ? "No one matches" : "No one here yet"}
            description={filtersActive ? "Try a different search or filter." : "People appear here when they sign up or are invited."}
          />
        </Card>
      ) : (
        <>
          <Table>
            <THead>
              <tr>
                <TH>Person</TH>
                <TH>Roles</TH>
                <TH>Student ID</TH>
                <TH>Status</TH>
                <TH>Last sign-in</TH>
                <TH align="right">
                  <span className="sr-only">Actions</span>
                </TH>
              </tr>
            </THead>
            <TBody>
              {data.items.map((person) => (
                <TR key={person._id}>
                  <TD label="Person">
                    <span className="flex items-center gap-3">
                      <Avatar name={displayName(person)} email={person.email} size="sm" />
                      <span className="min-w-0">
                        <span className="block truncate font-medium text-foreground">{displayName(person)}</span>
                        <span className="block truncate text-xs text-muted-foreground">{person.email}</span>
                      </span>
                    </span>
                  </TD>
                  <TD label="Roles">
                    <RoleBadges roles={person.roles} />
                  </TD>
                  <TD label="Student ID">
                    <span className="font-mono text-xs text-muted-foreground">{person.studentId ?? "None"}</span>
                  </TD>
                  <TD label="Status">
                    {person.isActive ? (
                      <Badge tone="success" dot>
                        Active
                      </Badge>
                    ) : (
                      <Badge tone="danger" dot>
                        Deactivated
                      </Badge>
                    )}
                  </TD>
                  <TD label="Last sign-in">
                    <span className="whitespace-nowrap text-muted-foreground">{person.lastLogin ? formatDate(person.lastLogin) : "Never"}</span>
                  </TD>
                  <TD label="Actions" align="right">
                    <Button size="sm" variant="secondary" onClick={() => setManagingId(person._id)}>
                      Manage
                    </Button>
                  </TD>
                </TR>
              ))}
            </TBody>
          </Table>

          <div className="mt-4 flex items-center justify-between gap-3 text-sm text-muted-foreground">
            <span>
              Showing {from}-{to} of {total}
            </span>
            <div className="flex gap-2">
              <Button size="sm" variant="secondary" disabled={page <= 1} onClick={() => setPage((value) => value - 1)}>
                Previous
              </Button>
              <Button size="sm" variant="secondary" disabled={page >= lastPage} onClick={() => setPage((value) => value + 1)}>
                Next
              </Button>
            </div>
          </div>
        </>
      )}

      {managingId && (
        <ManageDialog
          userId={managingId}
          actorEmail={actorEmail}
          actorIsSuper={actorIsSuper}
          onClose={() => setManagingId(null)}
          onChanged={updateRow}
        />
      )}

      <InviteDialog open={inviting} actorIsSuper={actorIsSuper} onClose={() => setInviting(false)} onInvited={load} />
    </>
  );
}

function RoleBadges({ roles }: { roles: Role[] }) {
  return (
    <span className="flex flex-wrap gap-1.5">
      {sortRoles(roles).map((role) => (
        <Badge key={role} tone={PRIVILEGED.includes(role) ? "primary" : "neutral"}>
          {ROLE_LABELS[role]}
        </Badge>
      ))}
    </span>
  );
}

/** Learner and staff roles don't mix: choosing one side clears the other. */
function withRole(current: Role[], role: Role): Role[] {
  return role === ROLES.STUDENT ? [role] : [...current.filter((item) => item !== ROLES.STUDENT), role];
}

function RolePicker({
  value,
  choices = ROLE_CHOICES,
  onChange,
  canGrantPrivileged,
  lockedRoles = [],
}: {
  value: Role[];
  choices?: Role[];
  onChange: (roles: Role[]) => void;
  canGrantPrivileged: boolean;
  lockedRoles?: Role[];
}) {
  return (
    <fieldset className="space-y-2">
      <legend className="mb-2 text-sm font-medium text-foreground">Roles</legend>
      {choices.map((role) => {
        const checked = value.includes(role);
        const disabled = (PRIVILEGED.includes(role) && !canGrantPrivileged) || lockedRoles.includes(role) || (role === ROLES.STUDENT && lockedRoles.length > 0);
        return (
          <label
            key={role}
            className={cn(
              "flex items-start gap-3 rounded-md border border-border bg-surface p-3 text-sm transition-colors has-checked:border-primary has-checked:bg-primary-soft",
              disabled ? "cursor-not-allowed opacity-60" : "cursor-pointer hover:border-border-strong"
            )}
          >
            <input
              type="checkbox"
              className="mt-0.5 size-4 shrink-0"
              checked={checked}
              disabled={disabled}
              onChange={() => onChange(checked ? value.filter((item) => item !== role) : withRole(value, role))}
            />
            <span>
              <span className="block font-medium text-foreground">{ROLE_LABELS[role]}</span>
              <span className="block text-muted-foreground">{ROLE_DESCRIPTIONS[role]}</span>
            </span>
          </label>
        );
      })}
      {!canGrantPrivileged && <p className="text-xs text-muted-foreground">Only a super admin can give or remove admin access.</p>}
    </fieldset>
  );
}

function ManageDialog({
  userId,
  actorEmail,
  actorIsSuper,
  onClose,
  onChanged,
}: {
  userId: string;
  actorEmail: string | null;
  actorIsSuper: boolean;
  onClose: () => void;
  onChanged: (user: UserSummary) => void;
}) {
  const showError = useErrorDialog();
  const [user, setUser] = useState<UserDetail | null>(null);
  const [failed, setFailed] = useState(false);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phone, setPhone] = useState("");
  const [roles, setRoles] = useState<Role[]>([]);
  const [busy, setBusy] = useState<"profile" | "roles" | "status" | "studentId" | null>(null);
  const [confirmingDeactivate, setConfirmingDeactivate] = useState(false);

  const load = useCallback(async () => {
    try {
      const data = await getUser(userId);
      setUser(data);
      setFirstName(data.firstName);
      setLastName(data.lastName);
      setPhone(data.phone);
      setRoles(data.roles);
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }, [userId]);

  useEffect(() => {
    load();
  }, [load]);

  async function apply(kind: "profile" | "roles" | "status" | "studentId", action: () => Promise<UserSummary>, message: string) {
    setBusy(kind);
    try {
      const updated = await action();
      setUser((current) => (current ? { ...current, ...updated } : current));
      setRoles(updated.roles);
      onChanged(updated);
      setConfirmingDeactivate(false);
      toast.success(message);
    } catch (error) {
      showError({ title: "That change wasn't saved", error });
    } finally {
      setBusy(null);
    }
  }

  const isSelf = Boolean(user && actorEmail && user.email.toLowerCase() === actorEmail.toLowerCase());
  const targetIsSuper = user?.roles.includes(ROLES.SUPER_ADMIN) ?? false;
  const canEditRoles = actorIsSuper || !targetIsSuper;
  const rolesChanged = user ? [...roles].sort().join() !== [...user.roles].sort().join() : false;
  const profileChanged = user ? firstName !== user.firstName || lastName !== user.lastName || phone !== user.phone : false;
  const lockedRoles: Role[] = isSelf && targetIsSuper ? [ROLES.SUPER_ADMIN] : [];

  return (
    <Dialog open onClose={onClose} title={user ? displayName(user) : "Manage person"}>
      {failed ? (
        <ErrorState title="This person didn't load" onRetry={load} />
      ) : !user ? (
        <PageLoader />
      ) : (
        <div className="space-y-8">
          <div className="flex items-center gap-3">
            <Avatar name={displayName(user)} email={user.email} size="sm" />
            <div className="min-w-0">
              <p className="truncate text-sm text-foreground">{user.email}</p>
              <p className="text-xs text-muted-foreground">
                Joined {user.createdAt ? formatDate(user.createdAt) : "date unknown"}. Last signed in{" "}
                {user.lastLogin ? formatDate(user.lastLogin) : "never"}.
              </p>
            </div>
          </div>

          <section aria-label="Details" className="space-y-4">
            <h3 className="text-sm font-semibold text-foreground">Details</h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="First name" htmlFor="manage-first">
                <Input id="manage-first" value={firstName} onChange={(event) => setFirstName(event.target.value)} />
              </Field>
              <Field label="Last name" htmlFor="manage-last">
                <Input id="manage-last" value={lastName} onChange={(event) => setLastName(event.target.value)} />
              </Field>
              <Field label="Phone" htmlFor="manage-phone">
                <Input id="manage-phone" type="tel" value={phone} onChange={(event) => setPhone(event.target.value)} />
              </Field>
            </div>
            <Button
              size="sm"
              variant="secondary"
              loading={busy === "profile"}
              disabled={!profileChanged}
              onClick={() => apply("profile", () => updateUserProfile(user._id, { firstName, lastName, phone }), "Details saved")}
            >
              Save details
            </Button>
          </section>

          <section aria-label="Roles" className="space-y-4">
            {!isStaff(user.roles) ? (
              <>
                <h3 className="text-sm font-semibold text-foreground">Roles</h3>
                <RoleBadges roles={user.roles} />
                <p className="text-sm text-muted-foreground">
                  A learner account can&apos;t be given staff roles. To add this person as staff, invite them with a separate email.
                </p>
              </>
            ) : canEditRoles ? (
              <>
                <RolePicker value={roles} onChange={setRoles} canGrantPrivileged={actorIsSuper} lockedRoles={lockedRoles} />
                {roles.includes(ROLES.STUDENT) && !isStaff(roles) && (
                  <Alert tone="warning">
                    This removes their staff access. You can&apos;t make this account staff again. They would need a separate email.
                  </Alert>
                )}
                <Button
                  size="sm"
                  variant="secondary"
                  loading={busy === "roles"}
                  disabled={!rolesChanged || roles.length === 0}
                  onClick={() => apply("roles", () => updateUserRoles(user._id, roles), "Roles saved")}
                >
                  Save roles
                </Button>
              </>
            ) : (
              <>
                <h3 className="text-sm font-semibold text-foreground">Roles</h3>
                <RoleBadges roles={user.roles} />
                <Alert tone="info">Only a super admin can change a super admin&apos;s roles.</Alert>
              </>
            )}
          </section>

          <section aria-label="Student ID" className="space-y-3">
            <h3 className="text-sm font-semibold text-foreground">Student ID</h3>
            {user.studentId ? (
              <p className="font-mono text-sm text-foreground">{user.studentId}</p>
            ) : isStaff(user.roles) ? (
              <p className="text-sm text-muted-foreground">Staff don&apos;t have a student ID.</p>
            ) : (
              <>
                <p className="text-sm text-muted-foreground">
                  Learners get an ID when they are admitted to a programme. Issue one here only if you need it sooner.
                </p>
                <Button
                  size="sm"
                  variant="secondary"
                  icon={<IdCard />}
                  loading={busy === "studentId"}
                  onClick={() => apply("studentId", () => issueStudentId(user._id), "Student ID issued")}
                >
                  Issue student ID
                </Button>
              </>
            )}
          </section>

          <section aria-label="Account" className="space-y-3">
            <h3 className="text-sm font-semibold text-foreground">Account</h3>
            {user.isActive ? (
              isSelf ? (
                <p className="text-sm text-muted-foreground">You can&apos;t deactivate your own account.</p>
              ) : confirmingDeactivate ? (
                <div className="space-y-3 rounded-md border border-border bg-danger-soft p-4">
                  <p className="text-sm text-foreground">
                    They will be signed out within a minute and can&apos;t sign in again until you reactivate the account. Their
                    courses, progress and payments are kept.
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      size="sm"
                      variant="secondary"
                      className="text-danger"
                      loading={busy === "status"}
                      onClick={() => apply("status", () => updateUserStatus(user._id, false), "Account deactivated")}
                    >
                      Deactivate account
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => setConfirmingDeactivate(false)}>
                      Cancel
                    </Button>
                  </div>
                </div>
              ) : (
                <Button size="sm" variant="secondary" className="text-danger" onClick={() => setConfirmingDeactivate(true)}>
                  Deactivate account
                </Button>
              )
            ) : (
              <>
                <p className="text-sm text-muted-foreground">
                  This account was deactivated{user.deactivatedAt ? ` on ${formatDate(user.deactivatedAt)}` : ""}.
                </p>
                <Button
                  size="sm"
                  variant="secondary"
                  loading={busy === "status"}
                  onClick={() => apply("status", () => updateUserStatus(user._id, true), "Account reactivated")}
                >
                  Reactivate account
                </Button>
              </>
            )}
          </section>
        </div>
      )}
    </Dialog>
  );
}

function InviteDialog({
  open,
  actorIsSuper,
  onClose,
  onInvited,
}: {
  open: boolean;
  actorIsSuper: boolean;
  onClose: () => void;
  onInvited: () => void;
}) {
  const showError = useErrorDialog();
  const [email, setEmail] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [roles, setRoles] = useState<Role[]>([ROLES.INSTRUCTOR]);
  const [saving, setSaving] = useState(false);
  const [result, setResult] = useState<InviteResult | null>(null);

  function close() {
    setEmail("");
    setFirstName("");
    setLastName("");
    setRoles([ROLES.INSTRUCTOR]);
    setResult(null);
    onClose();
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    try {
      const invite = await inviteUser({
        email: email.trim(),
        firstName: firstName.trim() || undefined,
        lastName: lastName.trim() || undefined,
        roles,
      });
      setResult(invite);
      onInvited();
      toast.success(invite.created ? "Person added" : "Roles added");
    } catch (error) {
      showError({ title: "The invitation wasn't saved", error });
    } finally {
      setSaving(false);
    }
  }

  const signInUrl = `${typeof window !== "undefined" ? window.location.origin : ""}/signin`;

  return (
    <Dialog open={open} onClose={close} title="Invite staff">
      {result ? (
        <div className="space-y-4">
          {result.emailSent ? (
            <Alert tone="info">We emailed {result.user.email} with a link to sign in.</Alert>
          ) : (
            <Alert tone="warning">
              Saved, but no email was sent because email isn&apos;t set up on the server. Ask them to sign in at {signInUrl} with{" "}
              {result.user.email}.
            </Alert>
          )}
          {!result.created && (
            <p className="text-sm text-muted-foreground">This email already had an account, so the new roles were added to it.</p>
          )}
          <div className="flex justify-end">
            <Button onClick={close}>Done</Button>
          </div>
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-5">
          <Field label="Email" htmlFor="invite-email">
            <Input
              id="invite-email"
              type="email"
              required
              icon={<Mail />}
              placeholder="name@example.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="First name" htmlFor="invite-first">
              <Input id="invite-first" value={firstName} onChange={(event) => setFirstName(event.target.value)} />
            </Field>
            <Field label="Last name" htmlFor="invite-last">
              <Input id="invite-last" value={lastName} onChange={(event) => setLastName(event.target.value)} />
            </Field>
          </div>
          <RolePicker value={roles} choices={STAFF_CHOICES} onChange={setRoles} canGrantPrivileged={actorIsSuper} />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={close}>
              Cancel
            </Button>
            <Button type="submit" loading={saving} disabled={!email.trim() || roles.length === 0}>
              Send invitation
            </Button>
          </div>
        </form>
      )}
    </Dialog>
  );
}
