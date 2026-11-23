import { Suspense } from "react";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import LoginForm from "@/components/auth/LoginForm";

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-[65vh] bg-cream" />}>
      <LoginContent />
    </Suspense>
  );
}

async function LoginContent() {
  const session = await auth();
  if (session?.user?.id === "admin") redirect("/admin");

  return <LoginForm />;
}
