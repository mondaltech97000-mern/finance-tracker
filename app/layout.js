
import { Geist_Mono, Outfit } from "next/font/google";
import "./globals.css";

import { ClerkProvider } from "@clerk/nextjs";
import { Toaster } from "@/components/ui/sonner";
import { ThemeProvider } from "@/components/theme-provider";
import SnowfallManager from "./SnowfallManager";

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "Finance Tracker",
  description: "Manage your personal finances",
};

export default function RootLayout({ children }) {
  return (
    <ClerkProvider>
      <html
        lang="en"
        suppressHydrationWarning
        className={`${outfit.variable} ${geistMono.variable} h-full antialiased`}
      >
        <body className="min-h-full flex flex-col">
          <ThemeProvider
            attribute="class"
            defaultTheme="light"
            enableSystem
          >
            {/* Winter background and snowfall */}
            <SnowfallManager />

            {/* Main application content */}
           <div className="relative z-10 flex min-h-screen flex-col">
  <Toaster />
  {children}
</div>
          </ThemeProvider>
        </body>
      </html>
    </ClerkProvider>
  );
}
