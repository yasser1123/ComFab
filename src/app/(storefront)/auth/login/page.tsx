import { Suspense } from "react";
import { googleKeys } from "@/lib/env";
import { LoginForm } from "./login-form";

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm google={googleKeys !== null} />
    </Suspense>
  );
}
