"use client";

import React from "react";
import { ThemeProvider } from "@/context/ThemeContext";
import { AuthProvider } from "@/context/AuthContext";
import { AssetsProvider } from "@/context/AssetsContext";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider>
      <AuthProvider>
        <AssetsProvider>{children}</AssetsProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
