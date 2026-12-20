import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { hasDashboardAccess } from "@/lib/access";
import { getLeadPhoto } from "@/lib/leads";
import { listTeamEmails } from "@/lib/team";

/**
 * Serves one customer photo to the owner/team dashboard only.
 * Photos are never public URLs.
 */
export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
): Promise<NextResponse> {
  const user = await auth.getSession();
  if (!user || !hasDashboardAccess(user, await listTeamEmails())) {
    return NextResponse.json({ error: "Dashboard access only." }, { status: 403 });
  }
  const { id } = await params;
  const photoId = Number.parseInt(id, 10);
  if (!Number.isInteger(photoId)) {
    return NextResponse.json({ error: "Invalid photo." }, { status: 400 });
  }
  const photo = await getLeadPhoto(photoId);
  if (!photo) {
    return NextResponse.json({ error: "Photo not found." }, { status: 404 });
  }
  const bytes = Buffer.from(photo.dataBase64, "base64");
  return new NextResponse(new Uint8Array(bytes), {
    headers: {
      "Content-Type": photo.contentType,
      "Content-Length": String(bytes.length),
      "Cache-Control": "private, max-age=3600",
      "Content-Disposition": "inline",
    },
  });
}
