import InitColorSchemeScript from "@mui/material/InitColorSchemeScript";
import { AppRouterCacheProvider } from "@mui/material-nextjs/v15-appRouter";
import AppLayout from "@/components/AppLayout";
import { ThemeProvider } from "@/components/ThemeProvider";
import PageTransition from "@/components/PageTransition";
import AuthProvider from "@/components/providers/AuthProvider";
import { QueryProvider } from "@/components/providers/QueryProvider";
import type { Metadata, Viewport } from "next";
import "@/styles/globals.css";
import React, { Suspense } from "react";
import { Work_Sans } from "next/font/google";
import Loader from "@/components/Loader";
import { COLOR_SCHEME_ATTRIBUTE, COLOR_SCHEME_CONFIG } from "@/theme/colorScheme";

const workSans = Work_Sans({
  subsets: ["latin"],
  variable: "--font-work-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: "OnePe - Once & for all Payment",
  description: "Modern financial app for all your payment needs",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover", // needed for the safe-area insets used by the header, footer and sheets
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    // The script below sets the theme class on <html> before React hydrates, so that difference is expected.
    // The font variable is on <html> too, because MUI's font variables on :root refer to it.
    <html lang="en" className={workSans.variable} suppressHydrationWarning>
      <head>
        {/* In the head, so it runs before the browser can paint any of the body. */}
        <InitColorSchemeScript attribute={COLOR_SCHEME_ATTRIBUTE} {...COLOR_SCHEME_CONFIG} />
      </head>
      <body className={workSans.className}>
        <AppRouterCacheProvider options={{ enableCssLayer: true }}>
          {/* Outside Suspense, so the exported HTML already contains the colours and doesn't flash. */}
          <ThemeProvider>
            <Suspense fallback={<Loader />}>
              <QueryProvider>
                <AuthProvider>
                  <AppLayout>
                    <PageTransition>{children}</PageTransition>
                  </AppLayout>
                </AuthProvider>
              </QueryProvider>
            </Suspense>
          </ThemeProvider>
        </AppRouterCacheProvider>
      </body>
    </html>
  );
}
