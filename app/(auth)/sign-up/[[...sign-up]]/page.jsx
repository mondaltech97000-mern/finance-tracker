import { SignUp } from "@clerk/nextjs";
import AuthShell from "@/app/_components/AuthShell";
import { clerkAppearance } from "@/app/_components/clerkAppearance";

export default function SignUpPage() {
  return (
    <AuthShell
      heading="Start taking control of your money today."
      subheading="Create your free account and build your first budget in minutes."
    >
      <SignUp forceRedirectUrl="/dashboard" appearance={clerkAppearance} />
    </AuthShell>
  );
}