"use client";

import { createTheme } from "@mui/material/styles";

/** MUI theme matching the Gypsuma brand palette and typography. */
export const adminTheme = createTheme({
  palette: {
    primary: { main: "#221E1A", dark: "#43392E" },
    secondary: { main: "#C4805E", dark: "#B0683F", contrastText: "#FFF8EF" },
    background: { default: "#F2EDE4", paper: "#FFFDF9" },
    text: { primary: "#221E1A", secondary: "#8A7F73" },
    divider: "#E9DFD2",
    success: { main: "#4E7340" },
    warning: { main: "#9A6A28" },
    error: { main: "#B0633C" },
  },
  shape: { borderRadius: 12 },
  typography: {
    fontFamily: "var(--font-jost), var(--font-tajawal), sans-serif",
    button: { textTransform: "none", fontWeight: 500 },
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: { borderRadius: 999 },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: { fontWeight: 600 },
      },
    },
    MuiTextField: {
      defaultProps: { size: "small" },
    },
    MuiTableCell: {
      styleOverrides: {
        head: {
          background: "#F7F2EB",
          color: "#A18E7B",
          fontSize: 12,
          letterSpacing: "0.08em",
          textTransform: "uppercase",
        },
      },
    },
  },
});

export const ORDER_STATUS_META = {
  new: { label: "New", bg: "#E8F0E2", fg: "#4E7340" },
  casting: { label: "Casting", bg: "#F4E8D7", fg: "#9A6A28" },
  shipped: { label: "Shipped", bg: "#E3EAF2", fg: "#3F5F86" },
  delivered: { label: "Delivered", bg: "#EFE7DB", fg: "#6E6357" },
} as const;
