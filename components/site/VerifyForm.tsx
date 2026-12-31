"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button, Field, Input } from "@/components/ui";

export function VerifyForm() {
  const router = useRouter();
  const [code, setCode] = useState("");
  function submit(event: FormEvent) {
    event.preventDefault();
    const clean = code.trim().toUpperCase().replace(/[^A-Z0-9]/g, "");
    if (clean) router.push(`/verify/${clean.slice(0, 4)}-${clean.slice(4, 8)}-${clean.slice(8, 10)}`);
  }
  return (
    <form onSubmit={submit} className="max-w-md">
      <Field label="Verification code" htmlFor="certificate-code">
        <Input
          id="certificate-code"
          size="lg"
          required
          pattern="([^A-Za-z0-9]*[A-Za-z0-9]){10,}[^A-Za-z0-9]*"
          title="Enter the ten letters and numbers of the code"
          placeholder="K7QP-M3XD-9R"
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          className="uppercase tabular-nums placeholder:normal-case"
          value={code}
          onChange={(event) => setCode(event.target.value)}
        />
      </Field>
      <Button type="submit" size="lg" className="mt-4">
        Check certificate
      </Button>
    </form>
  );
}
