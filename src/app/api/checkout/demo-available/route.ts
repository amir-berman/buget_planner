import { NextResponse } from "next/server";

export async function GET() {
  const available =
    process.env.NODE_ENV === "development" &&
    process.env.CHECKOUT_DEMO_MODE === "1";
  return NextResponse.json({ available });
}
