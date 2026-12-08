"use client";

import { createTheme } from "@mui/material/styles";

/** MUI theme matching the Gypsuma brand palette and typography. */
export const adminTheme = createTheme({
  palette: {
    primary: { main: "#242E52", dark: "#37416A" },
    secondary: { main: "#D5AD58", dark: "#BD9440", contrastText: "#FFFDF9" },
    background: { default: "#F2EEE4", paper: "#FFFDF9" },
    text: { primary: "#242E52", secondary: "#99A2B8" },
    divider: "#E6DFD0",
    success: { main: "#4E7340" },
    warning: { main: "#A97F2C" },
    error: { main: "#A97F2C" },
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
          background: "#FAF7F0",
          color: "#8590AA",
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
  casting: { label: "Casting", bg: "#F2EBDC", fg: "#A97F2C" },
  shipped: { label: "Shipped", bg: "#E3EAF2", fg: "#3F5F86" },
  delivered: { label: "Delivered", bg: "#F0E9DB", fg: "#5B6688" },
} as const;
