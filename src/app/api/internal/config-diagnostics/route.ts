import { NextResponse } from "next/server";
import { assertInternalDebugAuth } from "@/lib/internal/debug-auth";
import { buildEnvDiagnosticsReport } from "@/lib/config/env-diagnostics";

/**
 * Internal / dev: configuration & delivery readiness (no secret values).
 * Auth: same as other /api/internal/* routes (Bearer INTERNAL_ORDER_DEBUG_SECRET in prod).
 */
export async function GET(req: Request) {
  const auth = assertInternalDebugAuth(req);
  if (!auth.ok) {
    return NextResponse.json({ error: "unauthorized" }, { status: auth.status });
  }
  return NextResponse.json(buildEnvDiagnosticsReport());
}
