"use client";

import { ThemeProvider } from "@mui/material/styles";
import { adminTheme } from "./theme";

/** Shared MUI theme wrapper for all admin routes (login + dashboard). */
export function AdminThemeProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  return <ThemeProvider theme={adminTheme}>{children}</ThemeProvider>;
}
