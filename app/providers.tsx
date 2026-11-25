"use client";

import type { ReactNode } from "react";
import { SessionProvider } from "next-auth/react";
import { SystemThemeListener } from "@/components/theme/SystemThemeListener";
import { DialogsProvider } from "@/components/ui/Dialogs";
import { AppToaster } from "@/components/ui/Toaster";

export default function Providers({ children }: { children: ReactNode }) {
  return (
    <SessionProvider>
      <DialogsProvider>
        {children}
        <AppToaster />
      </DialogsProvider>
      <SystemThemeListener />
    </SessionProvider>
  );
}
