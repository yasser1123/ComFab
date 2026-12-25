import { Suspense } from "react";
import { googleKeys } from "@/lib/env";
import { RegisterForm } from "./register-form";

export default function RegisterPage() {
  return (
    <Suspense>
      <RegisterForm google={googleKeys !== null} />
    </Suspense>
  );
}
