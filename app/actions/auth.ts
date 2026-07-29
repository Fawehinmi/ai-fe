"use server";

export async function requestOtp(email: string) {
  const backendUrl = process.env.BACKEND_URL || "http://localhost:7000";
  
  try {
    const res = await fetch(`${backendUrl}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });

    if (res.ok) {
      return { ok: true };
    }

    const data = await res.json();
    return { ok: false, message: data.message || "Failed to send OTP" };
  } catch (error) {
    console.error("requestOtp error:", error);
    return { ok: false, message: "Network error occurred" };
  }
}

export async function requestSignup(email: string, firstName: string, lastName: string, referralCode?: string) {
  const backendUrl = process.env.BACKEND_URL || "http://localhost:7000";
  
  try {
    const body: Record<string, string> = { email, firstName, lastName };
    if (referralCode) body.referralCode = referralCode;

    const res = await fetch(`${backendUrl}/auth/signup`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    if (res.ok) {
      return { ok: true };
    }

    const data = await res.json();
    return { ok: false, message: data.message || "Failed to sign up" };
  } catch (error) {
    console.error("requestSignup error:", error);
    return { ok: false, message: "Network error occurred" };
  }
}
