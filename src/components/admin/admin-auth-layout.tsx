/** Full-screen layout for the admin login page (no sidebar). */
export function AdminAuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div
      dir="ltr"
      className="flex min-h-screen items-center justify-center bg-admin-bg px-6 py-12 font-sans text-ink"
    >
      <div className="w-full max-w-md">{children}</div>
    </div>
  );
}
