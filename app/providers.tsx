"use client";

import type { ReactNode } from "react";
import { SessionProvider } from "next-auth/react";
import { SystemThemeListener } from "@/components/theme/SystemThemeListener";
import { DialogsProvider } from "@/components/ui/Dialogs";
import { AppToaster } from "@/components/ui/Toaster";

export default function Providers({ children }: { children: ReactNode }) {
  return (
    // Re-check the session every 5 minutes and when the tab regains focus,
    // so an expired session is noticed quickly.
    <SessionProvider refetchInterval={5 * 60} refetchOnWindowFocus>
      <DialogsProvider>
        {children}
        <AppToaster />
      </DialogsProvider>
      <SystemThemeListener />
    </SessionProvider>
  );
}
