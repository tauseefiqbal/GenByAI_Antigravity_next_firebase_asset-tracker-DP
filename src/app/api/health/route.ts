import { NextResponse } from "next/server";
import { isFirebaseConfigured } from "@/lib/firebase/client";

export async function GET() {
  return NextResponse.json({
    status: "ok",
    service: "asset-tracker",
    timestamp: new Date().toISOString(),
    firebase: {
      configured: isFirebaseConfigured(),
      mode: isFirebaseConfigured() ? "firebase" : "demo",
    },
  });
}
