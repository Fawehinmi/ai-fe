"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import {
  Alert,
  Avatar,
  Badge,
  Button,
  Card,
  CardHeader,
  EmptyState,
  ErrorState,
  Field,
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
  useErrorDialog,
} from "@/components/ui";
import { Check, Copy, Flame, Gift, Share, TrendingUp, Wallet } from "@/components/ui/icons";
import { getMyProfile } from "@/lib/api/referral";
import { siteConfig } from "@/lib/site-config";
import { formatDate, formatMoney, plural } from "@/lib/utils";

type Profile = Awaited<ReturnType<typeof getMyProfile>>;

export default function ProfilePage() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [failed, setFailed] = useState(false);

  const load = useCallback(async () => {
    try {
      setProfile(await getMyProfile());
    } catch {
      setFailed(true);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const header = <PageHeader title="Profile" description="Your account, streak and referral rewards." />;

  if (failed) {
    return (
      <>
        {header}
        <Card>
          <ErrorState
            title="Your profile didn't load"
            onRetry={() => {
              setFailed(false);
              load();
            }}
          />
        </Card>
      </>
    );
  }

  if (!profile) {
    return (
      <>
        {header}
        <PageLoader />
      </>
    );
  }

  const { user, referralCode, referralLink, rewardSummary } = profile;
  const fullName = [user.firstName, user.lastName].filter(Boolean).join(" ");
  const percent = siteConfig.referralRewardPercent;
  const streak = user.streakCount ?? 0;
  const bestStreak = Math.max(user.longestStreak ?? 0, streak);

  return (
    <>
      {header}

      <Card className="flex items-center gap-4">
        <Avatar name={fullName} email={user.email} size="lg" />
        <div className="min-w-0">
          <p className="truncate text-lg font-semibold text-foreground">{fullName || user.email}</p>
          {fullName && <p className="truncate text-sm text-muted-foreground">{user.email}</p>}
        </div>
      </Card>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Current streak" value={plural(streak, "day")} icon={<Flame />} />
        <Stat label="Best streak" value={plural(bestStreak, "day")} icon={<TrendingUp />} />
        <Stat label="Total earned" value={formatMoney(rewardSummary.totalEarned)} icon={<Wallet />} tone="success" />
        <Stat label="Rewards" value={rewardSummary.rewardCount} icon={<Gift />} />
      </div>

      <Card className="mt-6">
        <CardHeader title="Invite friends" description={`You earn ${percent}% of a friend's first course purchase.`} />
        {referralCode ? (
          <>
            <div className="mt-6 grid gap-4 lg:grid-cols-2">
              <CopyField id="referral-code" label="Referral code" value={referralCode} mono />
              {referralLink && <CopyField id="referral-link" label="Referral link" value={referralLink} />}
            </div>
            <ol className="mt-6 grid gap-4 border-t border-border pt-5 text-sm sm:grid-cols-3">
              {["Share your code or link.", "Your friend signs up and buys a course.", `You receive ${percent}% of what they paid.`].map((step, index) => (
                <li key={step} className="flex gap-3">
                  <span className="grid size-6 shrink-0 place-items-center rounded-full bg-primary-soft text-xs font-semibold text-primary">{index + 1}</span>
                  <span className="pt-0.5 text-muted-foreground">{step}</span>
                </li>
              ))}
            </ol>
          </>
        ) : (
          <Alert tone="info" className="mt-5">
            Your referral code appears here once your account setup is complete.
          </Alert>
        )}
      </Card>

      <section className="mt-10" aria-labelledby="rewards-heading">
        <h2 id="rewards-heading" className="text-lg font-semibold text-foreground">
          Reward history
        </h2>
        {rewardSummary.rewards.length === 0 ? (
          <Card className="mt-4">
            <EmptyState
              icon={<Gift className="size-5" />}
              title="No rewards yet"
              description={`Share your referral link. When a friend buys their first course, you earn ${percent}% and it shows here.`}
            />
          </Card>
        ) : (
          <Table className="mt-4">
            <THead>
              <tr>
                <TH>Type</TH>
                <TH>Details</TH>
                <TH>Date</TH>
                <TH align="right">Amount</TH>
              </tr>
            </THead>
            <TBody>
              {rewardSummary.rewards.map((reward) => {
                const referred = reward.referredUserId && typeof reward.referredUserId === "object" ? reward.referredUserId : null;
                const referredName = referred ? [referred.firstName, referred.lastName].filter(Boolean).join(" ") || referred.email : "";
                return (
                  <TR key={reward._id}>
                    <TD>
                      {reward.type === "referral" ? (
                        <Badge tone="primary" icon={<Share className="size-3" />}>
                          Referral
                        </Badge>
                      ) : (
                        <Badge icon={<Flame className="size-3" />}>Daily login</Badge>
                      )}
                    </TD>
                    <TD label="Details">
                      <span className="text-foreground">{referred ? `Referred ${referredName}` : reward.description}</span>
                    </TD>
                    <TD label="Date">
                      <span className="whitespace-nowrap text-muted-foreground">{formatDate(reward.createdAt)}</span>
                    </TD>
                    <TD label="Amount" align="right">
                      <span className="font-semibold tabular-nums text-success">{formatMoney(reward.amount)}</span>
                    </TD>
                  </TR>
                );
              })}
            </TBody>
          </Table>
        )}
      </section>
    </>
  );
}

function CopyField({ id, label, value, mono = false }: { id: string; label: string; value: string; mono?: boolean }) {
  const [copied, setCopied] = useState(false);
  const showError = useErrorDialog();

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      toast.success(`${label} copied`);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      showError({ title: "Couldn't copy", message: "Select the text and copy it yourself." });
    }
  }

  return (
    <Field label={label} htmlFor={id}>
      <div className="flex gap-2">
        <Input id={id} readOnly value={value} onFocus={(event) => event.target.select()} className={mono ? "font-mono tracking-widest" : undefined} />
        <Button variant="secondary" icon={copied ? <Check /> : <Copy />} onClick={copy}>
          {copied ? "Copied" : "Copy"}
        </Button>
      </div>
    </Field>
  );
}
