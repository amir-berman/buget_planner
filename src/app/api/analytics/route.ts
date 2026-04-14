import { NextResponse } from "next/server";
import { logServerAnalytics } from "@/lib/analytics/server";

const ALLOWED = new Set(["begin_checkout", "purchase_success"]);

type Body = {
  event?: string;
  product_id?: string;
  order_id?: string;
};

export async function POST(req: Request) {
  let body: Body;
  try {
    body = (await req.json()) as Body;
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
  const ev = body.event;
  if (!ev || !ALLOWED.has(ev)) {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
  await logServerAnalytics(ev, {
    product_id: body.product_id,
    order_id: body.order_id,
  });
  return NextResponse.json({ ok: true });
}
