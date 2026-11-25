"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Badge,
  Button,
  Card,
  Chip,
  EmptyState,
  ErrorState,
  Input,
  PageHeader,
  PageLoader,
  Stat,
  Table,
  TBody,
  TD,
  TH,
  THead,
  TR,
  type BadgeTone,
} from "@/components/ui";
import { Search, Wallet } from "@/components/ui/icons";
import { UserCheck } from "@/components/ui/icons-extra";
import { SelectInput } from "@/components/ui/SelectInput";
import { cohortProgrammeId, listCohorts, type Cohort } from "@/lib/api/cohorts";
import { ENROLLMENT_STATUS_LABELS, type ProgrammeEnrollmentStatus, type ProgrammeTrack } from "@/lib/api/programme-enrollments";
import { listProgrammeLearners, type ProgrammeLearner, type ProgrammeLearnerList } from "@/lib/api/programme-learners";
import { listProgrammes, type ProgrammeListItem } from "@/lib/api/programmes";
import { formatDate, formatMoney } from "@/lib/utils";

const PAGE_SIZE = 25;
const STATUSES: ProgrammeEnrollmentStatus[] = ["active", "payment_overdue", "awaiting_payment", "expired", "completed"];
const TONES: Record<ProgrammeEnrollmentStatus, BadgeTone> = {
  active: "success",
  payment_overdue: "danger",
  awaiting_payment: "neutral",
  expired: "danger",
  completed: "primary",
  withdrawn: "neutral",
  upgraded: "neutral",
};

function person(row: ProgrammeLearner) {
  if (typeof row.userId === "object" && row.userId) {
    const name = [row.userId.firstName, row.userId.lastName].filter(Boolean).join(" ");
    return { name: name || row.userId.email, email: row.userId.email, studentId: row.userId.studentId ?? null };
  }
  return { name: "Learner", email: "", studentId: null };
}

export default function LearnersPage() {
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [programmeId, setProgrammeId] = useState("");
  const [cohortId, setCohortId] = useState("");
  const [track, setTrack] = useState<ProgrammeTrack | "">("");
  const [status, setStatus] = useState<ProgrammeEnrollmentStatus | "">("");
  const [page, setPage] = useState(1);
  const [data, setData] = useState<ProgrammeLearnerList | null>(null);
  const [programmes, setProgrammes] = useState<ProgrammeListItem[]>([]);
  const [cohorts, setCohorts] = useState<Cohort[]>([]);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    Promise.all([listProgrammes(), listCohorts()])
      .then(([programmeList, cohortList]) => {
        setProgrammes(programmeList);
        setCohorts(cohortList);
      })
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const load = useCallback(async () => {
    try {
      setData(
        await listProgrammeLearners({
          search: search || undefined,
          programmeId: programmeId || undefined,
          cohortId: cohortId || undefined,
          track: track || undefined,
          status: status || undefined,
          page,
          limit: PAGE_SIZE,
        })
      );
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }, [search, programmeId, cohortId, track, status, page]);

  useEffect(() => {
    load();
  }, [load]);

  const visibleCohorts = programmeId ? cohorts.filter((cohort) => cohortProgrammeId(cohort) === programmeId) : cohorts;
  const total = data?.total ?? 0;
  const lastPage = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const allCount = Object.values(data?.statusCounts ?? {}).reduce((sum, count) => sum + (count ?? 0), 0);

  return (
    <>
      <PageHeader title="Learners" description="Everyone studying a programme, self-paced or in a cohort, with their payments and access." />

      {data && (
        <div className="mb-6 grid gap-4 sm:grid-cols-3">
          <Stat label="Learners" value={allCount} icon={<UserCheck />} />
          <Stat label="Paid" value={formatMoney(data.totals.paid)} icon={<Wallet />} tone="success" />
          <Stat label="Still owed" value={formatMoney(data.totals.outstanding)} icon={<Wallet />} hint="By learners who've started" />
        </div>
      )}

      <div className="mb-5 space-y-3">
        <div className="flex flex-col gap-3 lg:flex-row">
          <div className="flex-1">
            <Input
              type="search"
              aria-label="Search learners"
              placeholder="Search by name, email or student ID"
              icon={<Search />}
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
            />
          </div>
          <div className="lg:w-56">
            <SelectInput
              aria-label="Programme"
              value={programmeId}
              onChange={(event) => {
                setProgrammeId(event.target.value);
                setCohortId("");
                setPage(1);
              }}
            >
              <option value="">All programmes</option>
              {programmes.map((programme) => (
                <option key={programme._id} value={programme._id}>
                  {programme.title}
                </option>
              ))}
            </SelectInput>
          </div>
          <div className="lg:w-44">
            <SelectInput
              aria-label="Cohort"
              value={cohortId}
              onChange={(event) => {
                setCohortId(event.target.value);
                setPage(1);
              }}
            >
              <option value="">All cohorts</option>
              {visibleCohorts.map((cohort) => (
                <option key={cohort._id} value={cohort._id}>
                  {cohort.name}
                </option>
              ))}
            </SelectInput>
          </div>
          <div className="lg:w-40">
            <SelectInput
              aria-label="Track"
              value={track}
              onChange={(event) => {
                setTrack(event.target.value as ProgrammeTrack | "");
                setPage(1);
              }}
            >
              <option value="">Both tracks</option>
              <option value="cohort">Cohort</option>
              <option value="self_paced">Self-paced</option>
            </SelectInput>
          </div>
        </div>
        <div className="flex gap-2 overflow-x-auto pb-1">
          <Chip
            selected={status === ""}
            count={allCount}
            onClick={() => {
              setStatus("");
              setPage(1);
            }}
          >
            Everyone
          </Chip>
          {STATUSES.map((value) => (
            <Chip
              key={value}
              selected={status === value}
              count={data?.statusCounts[value] ?? 0}
              onClick={() => {
                setStatus(value);
                setPage(1);
              }}
            >
              {ENROLLMENT_STATUS_LABELS[value]}
            </Chip>
          ))}
        </div>
      </div>

      {failed ? (
        <Card>
          <ErrorState title="Learners didn't load" onRetry={load} />
        </Card>
      ) : !data ? (
        <PageLoader />
      ) : data.items.length === 0 ? (
        <Card>
          <EmptyState
            icon={<UserCheck className="size-5" />}
            title="No learners here"
            description="Learners appear here once they start a self-paced programme or accept a cohort place."
          />
        </Card>
      ) : (
        <>
          <Table>
            <THead>
              <tr>
                <TH>Learner</TH>
                <TH>Programme</TH>
                <TH>Status</TH>
                <TH align="right">Paid</TH>
                <TH>Next payment</TH>
                <TH>Access until</TH>
              </tr>
            </THead>
            <TBody>
              {data.items.map((row) => {
                const who = person(row);
                const programme = typeof row.programmeId === "object" ? row.programmeId : null;
                const cohort = typeof row.cohortId === "object" && row.cohortId ? row.cohortId : null;
                return (
                  <TR key={row._id}>
                    <TD label="Learner">
                      <span className="block font-medium text-foreground">{who.name}</span>
                      <span className="block text-xs text-muted-foreground">{who.studentId ?? who.email}</span>
                    </TD>
                    <TD label="Programme">
                      <span className="block text-foreground">{programme?.title ?? "Programme"}</span>
                      <span className="block text-xs text-muted-foreground">{row.track === "cohort" ? `${cohort?.name ?? "Cohort"} cohort` : "Self-paced"}</span>
                    </TD>
                    <TD label="Status">
                      <Badge tone={TONES[row.status] ?? "neutral"} dot>
                        {ENROLLMENT_STATUS_LABELS[row.status] ?? row.status}
                      </Badge>
                    </TD>
                    <TD label="Paid" align="right">
                      <span className="whitespace-nowrap tabular-nums">
                        {formatMoney(row.amountPaid)}
                        {row.totalPrice > 0 ? ` of ${formatMoney(row.totalPrice)}` : ""}
                      </span>
                    </TD>
                    <TD label="Next payment">
                      <span className="whitespace-nowrap text-muted-foreground">
                        {row.nextInstalment ? `${formatMoney(row.nextInstalment.amount)} on ${formatDate(row.nextInstalment.dueDate)}` : "Fully paid"}
                      </span>
                    </TD>
                    <TD label="Access until">
                      <span className="whitespace-nowrap text-muted-foreground">{row.accessExpiresAt ? formatDate(row.accessExpiresAt) : "Not started"}</span>
                    </TD>
                  </TR>
                );
              })}
            </TBody>
          </Table>

          <div className="mt-4 flex items-center justify-between gap-3 text-sm text-muted-foreground">
            <span>
              Showing {(page - 1) * PAGE_SIZE + 1}-{Math.min(page * PAGE_SIZE, total)} of {total}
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
    </>
  );
}
