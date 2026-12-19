import { SignIn } from "@clerk/nextjs";
import AuthShell from "@/app/_components/AuthShell";
import { clerkAppearance } from "@/app/_components/clerkAppearance";

export default function SignInPage() {
  return (
    <AuthShell
      heading="Welcome back to smarter money management."
      subheading="Sign in to see your budgets, expenses and savings at a glance."
    >
      <SignIn forceRedirectUrl="/dashboard" appearance={clerkAppearance} />
    </AuthShell>
  );
}