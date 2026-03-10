import type { Metadata, Viewport } from "next";
import "./globals.css";
import Sidebar from "@/components/Sidebar";
import ClientInit from "@/components/ClientInit";

export const metadata: Metadata = {
  title: "FitTracker",
  description: "Your daily fitness & life tracker",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  themeColor: "#0c0c0f",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" style={{ colorScheme: "dark" }}>
      <body>
        <ClientInit />
        <main className="min-h-screen pb-24 px-4 pt-6 max-w-md mx-auto">
          {children}
        </main>
        <Sidebar />
      </body>
    </html>
  );
}
