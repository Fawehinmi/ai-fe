"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button, Input } from "@/components/ui";

export function VerifyForm() {
  const router = useRouter();
  const [code, setCode] = useState("");
  function submit(event: FormEvent) {
    event.preventDefault();
    const clean = code.trim().toUpperCase().replace(/[^A-Z0-9]/g, "");
    if (clean) router.push(`/verify/${clean.slice(0, 4)}-${clean.slice(4, 8)}-${clean.slice(8, 10)}`);
  }
  return (
    <form onSubmit={submit} className="flex max-w-md flex-col gap-3 sm:flex-row">
      <Input aria-label="Verification code" placeholder="K7QP-M3XD-9R" className="tracking-wider" value={code} onChange={(event) => setCode(event.target.value)} />
      <Button type="submit" disabled={code.replace(/[^A-Za-z0-9]/g, "").length < 10}>Check</Button>
    </form>
  );
}
