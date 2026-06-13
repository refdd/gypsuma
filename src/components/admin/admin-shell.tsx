"use client";

import { Toast } from "@/components/store/toast";
import { Sidebar } from "./sidebar";

/** Admin dashboard shell with sidebar navigation. */
export function AdminShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen bg-admin-bg font-sans text-ink">
      <Sidebar />
      <div className="min-w-0 flex-1 px-9.5 pb-15 pt-8.5">{children}</div>
      <Toast />
    </div>
  );
}
