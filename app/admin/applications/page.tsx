"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  Badge,
  ButtonLink,
  Card,
  Tab,
  TabBar,
  EmptyState,
  ErrorState,
  Input,
  PageHeader,
  PageLoader,
  Pager,
  Table,
  TBody,
  TD,
  TH,
  THead,
  TR,
} from "@/components/ui";
import { Search } from "@/components/ui/icons";
import { ClipboardCheck } from "@/components/ui/icons-extra";
import { SelectInput } from "@/components/ui/SelectInput";
import {
  APPLICATION_STATUS_LABELS,
  applicationCohort,
  applicationProgramme,
  listApplications,
  type ApplicationList,
  type ApplicationStatus,
  type StaffApplication,
} from "@/lib/api/applications";
import { cohortProgrammeId, listCohorts, type Cohort } from "@/lib/api/cohorts";
import { listProgrammes, type ProgrammeListItem } from "@/lib/api/programmes";
import { APPLICATION_TONES } from "@/lib/application-status";
import { formatDate } from "@/lib/utils";

const PAGE_SIZE = 25;

const STATUS_FILTERS: { value: ApplicationStatus | "all"; label: string }[] = [
  { value: "under_review", label: "Needs a decision" },
  { value: "placement", label: "Placement test" },
  { value: "admitted", label: "Offer made" },
  { value: "enrolled", label: "Enrolled" },
  { value: "waitlisted", label: "Waiting list" },
  { value: "rejected", label: "Not successful" },
  { value: "offer_expired", label: "Offer expired" },
  { value: "withdrawn", label: "Withdrawn" },
  { value: "all", label: "All" },
];

function applicantName(application: StaffApplication): { name: string; email: string } {
  if (typeof application.userId === "object" && application.userId) {
    const name = [application.userId.firstName, application.userId.lastName].filter(Boolean).join(" ");
    return { name: name || application.userId.email, email: application.userId.email };
  }
  return { name: "Applicant", email: "" };
}

export default function ApplicationsPage() {
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [programmeId, setProgrammeId] = useState("");
  const [cohortId, setCohortId] = useState("");
  const [status, setStatus] = useState<ApplicationStatus | "all">("under_review");
  const [page, setPage] = useState(1);

  const [data, setData] = useState<ApplicationList | null>(null);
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
        await listApplications({
          search: search || undefined,
          programmeId: programmeId || undefined,
          cohortId: cohortId || undefined,
          status: status === "all" ? undefined : status,
          page,
          limit: PAGE_SIZE,
        })
      );
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }, [search, programmeId, cohortId, status, page]);

  useEffect(() => {
    load();
  }, [load]);

  const visibleCohorts = programmeId ? cohorts.filter((cohort) => cohortProgrammeId(cohort) === programmeId) : cohorts;
  const total = data?.total ?? 0;
  const allCount = Object.values(data?.statusCounts ?? {}).reduce((sum, count) => sum + (count ?? 0), 0);

  return (
    <>
      <PageHeader title="Applications" description="Applications to join cohorts. Review answers and placement results, then decide." />

      <TabBar label="Application status">
        {STATUS_FILTERS.map((filter) => (
          <Tab
            key={filter.value}
            selected={status === filter.value}
            count={filter.value === "all" ? allCount : (data?.statusCounts[filter.value] ?? 0)}
            onClick={() => {
              setStatus(filter.value);
              setPage(1);
            }}
          >
            {filter.label}
          </Tab>
        ))}
      </TabBar>

      <div className="mb-4 flex flex-col gap-3 lg:flex-row">
          <div className="flex-1">
            <Input
              type="search"
              aria-label="Search applicants"
              placeholder="Search by name or email"
              icon={<Search />}
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
            />
          </div>
          <div className="lg:w-60">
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
          <div className="lg:w-52">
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
      </div>

      {failed ? (
        <Card>
          <ErrorState title="Applications didn't load" onRetry={load} />
        </Card>
      ) : !data ? (
        <PageLoader />
      ) : data.items.length === 0 ? (
        <Card>
          <EmptyState
            icon={<ClipboardCheck className="size-5" />}
            title={status === "under_review" ? "Nothing waiting for a decision" : "No applications here"}
            description={status === "under_review" ? "New applications appear here once the applicant finishes the placement step." : "Try a different filter."}
          />
        </Card>
      ) : (
        <>
          <Table>
            <THead>
              <tr>
                <TH>Applicant</TH>
                <TH>Programme and cohort</TH>
                <TH>Suggested start</TH>
                <TH>Applied</TH>
                <TH>Status</TH>
                <TH align="right">
                  <span className="sr-only">Actions</span>
                </TH>
              </tr>
            </THead>
            <TBody>
              {data.items.map((application) => {
                const person = applicantName(application);
                const programme = applicationProgramme(application);
                const cohort = applicationCohort(application);
                return (
                  <TR key={application._id}>
                    <TD label="Applicant">
                      <Link href={`/admin/applications/${application._id}`} className="block font-medium text-foreground hover:text-primary">
                        {person.name}
                      </Link>
                      <span className="block text-xs text-muted-foreground">{person.email}</span>
                    </TD>
                    <TD label="Programme and cohort">
                      <span className="block text-foreground">{programme?.title ?? "Programme"}</span>
                      <span className="block text-xs text-muted-foreground">{cohort?.name ?? ""}</span>
                    </TD>
                    <TD label="Suggested start">
                      <span className="text-muted-foreground">
                        {application.status === "placement" ? "Test not taken yet" : (application.recommendedLevelName ?? "Beginning")}
                      </span>
                    </TD>
                    <TD label="Applied">
                      <span className="whitespace-nowrap text-muted-foreground">{formatDate(application.submittedAt)}</span>
                    </TD>
                    <TD label="Status">
                      <Badge tone={APPLICATION_TONES[application.status] ?? "neutral"} dot>
                        {APPLICATION_STATUS_LABELS[application.status] ?? application.status}
                      </Badge>
                    </TD>
                    <TD label="Actions" align="right">
                      <ButtonLink href={`/admin/applications/${application._id}`} size="sm" variant="secondary">
                        Review
                      </ButtonLink>
                    </TD>
                  </TR>
                );
              })}
            </TBody>
          </Table>

          <Pager page={page} pageSize={PAGE_SIZE} total={total} onPage={setPage} />
        </>
      )}
    </>
  );
}
