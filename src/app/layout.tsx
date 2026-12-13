import type { Metadata, Viewport } from "next";
import { GoogleOAuthProvider } from "@react-oauth/google";
import { Toaster } from "@/components/ui/sonner";
import Navbar from "@/components/custom/Navbar";
import { UserProvider } from "@/providers/UserProvider";
import { ThemeProvider } from "@/components/theme/ThemeProvider";

import "./globals.css";

import { Open_Sans } from "next/font/google";

const openSans = Open_Sans({
    subsets: ["latin"],
    display: "swap",
});

export const metadata: Metadata = {
    title: "CMS",
    description:
        "Easily manage and publish content with a streamlined, intuitive CMS built with modern web technologies.",
};

export const viewport: Viewport = {
    width: "device-width",
    initialScale: 1,
    viewportFit: "cover",
};

const CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
if (!CLIENT_ID) throw new Error("Google Client ID is not defined");

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <GoogleOAuthProvider clientId={CLIENT_ID!}>
            {/* The theme class is set before React loads, so it differs from the server's HTML */}
            <html
                lang="en"
                className={openSans.className}
                suppressHydrationWarning
            >
                <body className="h-dvh flex flex-col overflow-hidden">
                    <ThemeProvider>
                        <Navbar />
                        <UserProvider>
                            <div className="flex-1 min-h-0 overflow-auto">
                                <main className="h-full min-h-full">
                                    {children}
                                </main>
                            </div>
                        </UserProvider>
                        <Toaster richColors />
                    </ThemeProvider>
                </body>
            </html>
        </GoogleOAuthProvider>
    );
}