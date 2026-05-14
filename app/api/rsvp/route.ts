const GOOGLE_SCRIPT_URL =
  "https://script.google.com/macros/s/AKfycbx5_rJLJeFBkGRXinhYfpnqFc5eRfSHys_B-gNvQxARYFTy_y39NdeqoXustQKMfoI/exec";

export async function POST(request: Request) {
  const body = (await request.json()) as {
    name?: string;
    phone?: string;
  };

  const name = body.name?.toString().trim() ?? "";
  const phone = body.phone?.toString().trim() ?? "";
  const phoneDigits = phone.replace(/\D/g, "");

  if (!name || !phone) {
    return Response.json(
      { message: "Name and phone number are required." },
      { status: 400 },
    );
  }

  if (phoneDigits.length !== 11 || !phoneDigits.startsWith("7")) {
    return Response.json(
      { message: "Phone number must be in the format +7 (XXX) XXX-XX-XX." },
      { status: 400 },
    );
  }

  const googleResponse = await fetch(GOOGLE_SCRIPT_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      createdAt: new Date().toISOString(),
      name,
      phone: `'${phone}`,
    }),
  });

  if (!googleResponse.ok) {
    return Response.json(
      { message: "Could not save RSVP to Google Sheets." },
      { status: 502 },
    );
  }

  const googleData = (await googleResponse.json().catch(() => null)) as
    | { ok?: boolean; error?: string }
    | null;

  if (!googleData?.ok) {
    return Response.json(
      {
        message:
          googleData?.error ?? "Google Sheets returned an invalid response.",
      },
      { status: 502 },
    );
  }

  return Response.json({
    message: "Thank you. Your RSVP has been added to the guest list.",
  });
}
