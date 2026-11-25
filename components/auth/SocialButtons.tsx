"use client";

import { signIn } from "next-auth/react";
import { useState } from "react";
import { GitHubIcon, GoogleIcon } from "@/components/AuthIcons";
import { Button, useErrorDialog } from "@/components/ui";

type Provider = "google" | "github";

export function SocialButtons({ redirectTo, disabled = false }: { redirectTo: string; disabled?: boolean }) {
  const [pending, setPending] = useState<Provider | null>(null);
  const showError = useErrorDialog();

  async function continueWith(provider: Provider) {
    setPending(provider);
    try {
      await signIn(provider, { redirectTo });
    } catch (error) {
      setPending(null);
      showError({ title: "Sign-in didn't start", error });
    }
  }

  return (
    <div className="grid gap-3">
      <Button
        variant="secondary"
        size="lg"
        fullWidth
        icon={<GoogleIcon />}
        loading={pending === "google"}
        disabled={disabled || pending !== null}
        onClick={() => continueWith("google")}
      >
        Continue with Google
      </Button>
      <Button
        variant="secondary"
        size="lg"
        fullWidth
        icon={<GitHubIcon />}
        loading={pending === "github"}
        disabled={disabled || pending !== null}
        onClick={() => continueWith("github")}
      >
        Continue with GitHub
      </Button>
    </div>
  );
}

export function AuthDivider() {
  return (
    <div className="my-6 flex items-center gap-3 text-sm text-muted-foreground before:h-px before:flex-1 before:bg-border after:h-px after:flex-1 after:bg-border">
      or
    </div>
  );
}
