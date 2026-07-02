import type { Metadata } from "next";
import { AdminThemeProvider } from "@/components/admin/admin-theme-provider";

export const metadata: Metadata = {
  title: "Gypsuma — Admin Panel",
  robots: { index: false, follow: false },
};

/** Admin is English-only and always LTR, regardless of the store language. */
export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div dir="ltr">
      <AdminThemeProvider>{children}</AdminThemeProvider>
    </div>
  );
}
