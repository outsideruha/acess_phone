import { setSettingValue } from "@/lib/admin/settings";
import { validateAdminRequest } from "@/lib/auth/request-auth";
import { NextResponse } from "next/server";

function fileExt(filename: string) {
  const lowered = filename.toLowerCase();
  if (lowered.endsWith(".png")) return ".png";
  if (lowered.endsWith(".jpg") || lowered.endsWith(".jpeg")) return ".jpg";
  return ".png";
}

export async function POST(request: Request) {
  const auth = await validateAdminRequest(request);
  if ("error" in auth) return auth.error;

  try {
    const form = await request.formData();
    const file = form.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json({ error: "업로드 파일이 없습니다." }, { status: 400 });
    }

    const bytes = Buffer.from(await file.arrayBuffer());
    const ext = fileExt(file.name);
    const mime = ext === ".jpg" ? "image/jpeg" : "image/png";
    const dataUrl = `data:${mime};base64,${bytes.toString("base64")}`;

    await setSettingValue(auth.serviceClient, "principal_stamp_path", dataUrl);
    return NextResponse.json({ path: dataUrl });
  } catch (error) {
    const message = error instanceof Error ? error.message : "직인 업로드 중 오류가 발생했습니다.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const auth = await validateAdminRequest(request);
  if ("error" in auth) return auth.error;

  try {
    await setSettingValue(auth.serviceClient, "principal_stamp_path", "");
    return NextResponse.json({ ok: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "직인 삭제 중 오류가 발생했습니다.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
