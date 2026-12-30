import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";
import { timingSafeEqual, createHash } from "node:crypto";
import { redirect } from "next/navigation";
import { allowed, demo } from "../../lib/db";
const key = () => {
  if ((process.env.SESSION_SECRET?.length || 0) < 32)
    throw Error("Configure session signing");
  return new TextEncoder().encode(process.env.SESSION_SECRET);
};
const digest = (s: string) => createHash("sha256").update(s).digest();
export async function admin() {
  const token = (await cookies()).get("cc-admin")?.value;
  if (!token || !process.env.ADMIN_EMAIL || !process.env.ADMIN_KEY)
    return false;
  try {
    const { payload } = await jwtVerify(token, key(), {
      algorithms: ["HS256"],
      audience: "cc-admin",
    });
    return payload.sub === process.env.ADMIN_EMAIL;
  } catch {
    return false;
  }
}
export async function login(f: FormData) {
  "use server";
  const secret = process.env.ADMIN_KEY;
  if (
    !(await allowed("login")) ||
    !secret ||
    secret.length < 32 ||
    !process.env.ADMIN_EMAIL ||
    String(f.get("email")) !== process.env.ADMIN_EMAIL ||
    !timingSafeEqual(digest(secret), digest(String(f.get("key"))))
  )
    redirect("/admin?error=login");
  const token = await new SignJWT({})
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(process.env.ADMIN_EMAIL)
    .setAudience("cc-admin")
    .setIssuedAt()
    .setExpirationTime("4h")
    .sign(key());
  (await cookies()).set("cc-admin", token, {
    httpOnly: true,
    path: "/admin",
    secure: !demo,
    sameSite: "strict",
    maxAge: 14400,
  });
  redirect("/admin");
}
export async function logout() {
  "use server";
  (await cookies()).set("cc-admin", "", { path: "/admin", maxAge: 0 });
  redirect("/admin");
}
