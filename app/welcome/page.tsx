import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { homePathFor } from "@/lib/routes";

/**
 * Google and GitHub sign-in land here, then each person is sent to the
 * right place: admins to admin, new learners to onboarding, everyone else
 * to their dashboard.
 */
export default async function WelcomePage() {
  const session = await auth();
  if (!session) redirect("/signin");
  redirect(homePathFor(session));
}
