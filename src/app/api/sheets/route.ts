import { NextRequest, NextResponse } from "next/server";

// direct push !!! 
const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbz2lj56tMibW5KEbLX2Ez94P2l3z5VrHRXa5yA4ScYngZouvMrgfXkHPyHvaa-FI8dqrg/exec";

export async function POST(req: NextRequest) {
  if (!SCRIPT_URL) {
    return NextResponse.json({ error: "No script URL configured" }, { status: 500 });
  }

  try {
    const body = await req.json();

    const res = await fetch(SCRIPT_URL, {
      method: "POST",
      body: JSON.stringify(body),
      redirect: "follow",
    });

    const text = await res.text();
    try {
      return NextResponse.json(JSON.parse(text));
    } catch {
      return NextResponse.json(
        { error: "Invalid response from Google Sheets" },
        { status: 502 }
      );
    }
  } catch (error) {
    console.error("Sheets proxy error:", error);
    return NextResponse.json({ error: "Failed to reach Google Sheets" }, { status: 500 });
  }
}
