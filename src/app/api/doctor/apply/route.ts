import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { doctorService } from "@/lib/services/doctor.service";
import { doctorApplicationSchema } from "@/lib/validators";
import { logger } from "@/lib/logger";

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const parsed = doctorApplicationSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const profile = await doctorService.submitApplication(
      session.user.id,
      {
        ...parsed.data,
        licenseDocumentUrl: parsed.data.licenseDocumentUrl || undefined,
        additionalDocumentUrl: parsed.data.additionalDocumentUrl || undefined,
      }
    );

    return NextResponse.json({ success: true, profile }, { status: 201 });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to submit application";

    if (message === "License number already registered") {
      return NextResponse.json(
        { error: "This medical license number is already registered" },
        { status: 409 }
      );
    }

    if (message === "Doctor application already submitted") {
      return NextResponse.json({ error: message }, { status: 409 });
    }

    logger.error("POST /api/doctor/apply error:", error);
    return NextResponse.json(
      { error: "Failed to submit application" },
      { status: 400 }
    );
  }
}
