import { NextResponse } from "next/server";
import { getLead, addLeadPhoto, countLeadPhotos } from "@/lib/leads";
import {
  CONTENT_TYPE_FOR_KIND,
  MAX_PHOTOS,
  validateStoredPhoto,
} from "@/lib/photo-rules";
import { verifyUploadToken } from "@/lib/upload-token";
import { clientKey, rateLimited } from "@/lib/rate-limit";
import { auth } from "@/lib/auth";
import { hasDashboardAccess } from "@/lib/access";
import { listTeamEmails } from "@/lib/team";

/**
 * Customer photo upload for one booking lead. Authorized by the
 * short-lived signed token issued in the booking response — photos
 * are stored in the DB and only ever served to the dashboard.
 * One photo per request (the form compresses and sends sequentially).
 */
export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
): Promise<NextResponse> {
  const { id } = await params;
  const leadId = Number.parseInt(id, 10);
  if (!Number.isInteger(leadId)) {
    return NextResponse.json({ error: "Invalid booking." }, { status: 400 });
  }
  const kindParam = new URL(req.url).searchParams.get("kind") ?? "customer";
  const kind = kindParam === "before" || kindParam === "after" ? kindParam : "customer";
  if (kind === "customer") {
    if (!verifyUploadToken(req.headers.get("x-upload-token"), leadId)) {
      return NextResponse.json(
        { error: "Upload link expired — submit the request again." },
        { status: 403 },
      );
    }
  } else {
    // Before/after job photos: dashboard session only.
    const user = await auth.getSession();
    if (!user || !hasDashboardAccess(user, await listTeamEmails())) {
      return NextResponse.json({ error: "Dashboard access only." }, { status: 403 });
    }
  }
  if (rateLimited(clientKey(req, "photo"), 30)) {
    return NextResponse.json(
      { error: "Too many uploads — wait a few minutes and try again." },
      { status: 429 },
    );
  }
  const lead = await getLead(leadId);
  if (!lead) {
    return NextResponse.json({ error: "Booking not found." }, { status: 404 });
  }
  if ((await countLeadPhotos(leadId, kind)) >= MAX_PHOTOS) {
    return NextResponse.json(
      { error: `Up to ${MAX_PHOTOS} photos per request.` },
      { status: 400 },
    );
  }
  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return NextResponse.json({ error: "Invalid upload." }, { status: 400 });
  }
  const file = form.get("photo");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No photo attached." }, { status: 400 });
  }
  const bytes = new Uint8Array(await file.arrayBuffer());
  const checked = validateStoredPhoto(bytes);
  if ("error" in checked) {
    return NextResponse.json({ error: checked.error }, { status: 400 });
  }
  const photo = await addLeadPhoto({
    leadId,
    kind,
    filename: file.name,
    contentType: CONTENT_TYPE_FOR_KIND[checked.kind],
    bytes,
  });
  return NextResponse.json(
    { ok: true, photoId: photo.id, count: await countLeadPhotos(leadId, kind) },
    { status: 201 },
  );
}
