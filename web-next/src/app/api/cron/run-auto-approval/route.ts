import { createSupabaseServiceRoleServerClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

function authorizeCron(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret) {
    return { ok: false as const, response: NextResponse.json({ error: "CRON_SECRET is not configured." }, { status: 500 }) };
  }

  const authHeader = request.headers.get("authorization") ?? "";
  if (authHeader !== `Bearer ${secret}`) {
    return { ok: false as const, response: NextResponse.json({ error: "Unauthorized cron request." }, { status: 401 }) };
  }

  return { ok: true as const };
}

async function runAutoApproval(request: Request) {
  const auth = authorizeCron(request);
  if (!auth.ok) {
    return auth.response;
  }

  const serviceClient = createSupabaseServiceRoleServerClient();
  if (!serviceClient) {
    return NextResponse.json({ error: "Supabase server environment is not configured." }, { status: 500 });
  }

  const { data, error } = await serviceClient.rpc("run_auto_approval");
  if (error) {
    return NextResponse.json({ error: `Failed to run auto approval: ${error.message}` }, { status: 500 });
  }

  return NextResponse.json({
    ok: true,
    updated_count: data ?? 0,
    ran_at: new Date().toISOString(),
  });
}

export async function GET(request: Request) {
  return runAutoApproval(request);
}

export async function POST(request: Request) {
  return runAutoApproval(request);
}

