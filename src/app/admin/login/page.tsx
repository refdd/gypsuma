import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { AdminAuthLayout } from "@/components/admin/admin-auth-layout";
import { LoginForm } from "@/components/admin/login/login-form";
import { SESSION_COOKIE, verifySessionToken } from "@/lib/auth";

export default async function AdminLoginPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (token && verifySessionToken(token)) {
    redirect("/admin");
  }

  return (
    <AdminAuthLayout>
      <LoginForm />
    </AdminAuthLayout>
  );
}
