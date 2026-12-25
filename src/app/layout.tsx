import type { Metadata } from "next";
import { Fira_Sans, Inconsolata } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/ui/ThemeProvider";
import { SessionProvider } from "@/components/auth/SessionProvider";
import { ALL_LESSONS } from "@/data/curriculum";

// Inconsolata is a coding font drawn after Consolas: headings, buttons and code use it.
// Fira Sans carries the reading text.
const inconsolata = Inconsolata({
  subsets: ["latin"],
  variable: "--font-inconsolata",
  display: "swap",
});

const firaSans = Fira_Sans({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  variable: "--font-fira-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Pylo | Free Interactive Python Course for Kids",
    template: "%s | Pylo",
  },
  description:
    `A free Python course for grades 6 to 8. Short illustrated lectures, code you can run in the browser, and ${ALL_LESSONS.length} lessons from first steps to AI.`,
};

const themeInitScript = `
(function() {
  try {
    var saved = localStorage.getItem('pylo-theme');
    var theme = (saved === 'dark' || saved === 'light')
      ? saved
      : (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    document.documentElement.setAttribute('data-theme', theme);
  } catch (e) {
    document.documentElement.setAttribute('data-theme', 'light');
  }
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-theme="light"
      suppressHydrationWarning
      className={`${inconsolata.variable} ${firaSans.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-screen antialiased bg-canvas text-ink font-sans">
        <ThemeProvider>
          <SessionProvider>{children}</SessionProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
