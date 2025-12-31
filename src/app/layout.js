import { Inter } from "next/font/google";
import "./globals.css";
import Link from 'next/link';

const inter = Inter({ subsets: ["latin"] });

export const metadata = {
  title: "Nigerian Tax Calculator 2026",
  description: "Free accounting and tax tool for Nigerian businesses based on the 2025 Tax Act.",
  manifest: "/manifest.json",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={inter.className + " bg-gray-50 text-gray-900 min-h-screen flex flex-col"}>
        <nav className="bg-green-700 text-white shadow-lg">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-16">
              <div className="flex items-center">
                <Link href="/" className="font-bold text-xl tracking-tight">
                  🇳🇬 TaxCalc <span className="text-xs font-normal opacity-75">2026 Act</span>
                </Link>
                <div className="hidden md:block ml-10 flex items-baseline space-x-4">
                  <NavLink href="/dashboard">Dashboard</NavLink>
                  <NavLink href="/income">Income</NavLink>
                  <NavLink href="/expenses">Expenses</NavLink>
                  <NavLink href="/reports">Reports</NavLink>
                </div>
              </div>
              <div className="hidden md:block">
                <span className="text-xs opacity-75">Beta</span>
              </div>
            </div>
          </div>
          {/* Mobile menu placeholder - simple list for MVP */}
          <div className="md:hidden flex justify-around bg-green-800 p-2 text-sm">
            <Link href="/dashboard">Dashboard</Link>
            <Link href="/income">Income</Link>
            <Link href="/expenses">Expenses</Link>
          </div>
        </nav>

        <main className="flex-grow container mx-auto px-4 py-8 max-w-5xl">
          {children}
        </main>

        <footer className="bg-gray-800 text-gray-400 text-center py-4 text-xs">
          <p>© 2026 Nigerian Tax Calc. Unofficial Tool.</p>
          <p className="mt-1">Based on Nigeria Tax Act 2025. Consult a professional.</p>
        </footer>
      </body>
    </html>
  );
}

function NavLink({ href, children }) {
  return (
    <Link
      href={href}
      className="px-3 py-2 rounded-md text-sm font-medium hover:bg-green-600 transition-colors"
    >
      {children}
    </Link>
  );
}
