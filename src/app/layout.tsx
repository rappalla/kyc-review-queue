import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";
import { getActiveUser, getAllUsers } from "@/lib/session";
import UserSwitcher from "@/components/UserSwitcher";

export const metadata: Metadata = {
  title: "KYC Review Queue",
  description: "Internal KYC review tool for a fintech compliance team.",
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [users, activeUser] = await Promise.all([getAllUsers(), getActiveUser()]);

  return (
    <html lang="en">
      <body>
        <header className="bg-gray-900 text-white">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-3">
            <div className="flex items-center gap-6">
              <Link href="/queue" className="text-lg font-semibold">
                KYC Review Queue
              </Link>
              <nav className="flex gap-4 text-sm text-gray-300">
                <Link href="/queue" className="hover:text-white">
                  Queue
                </Link>
                <Link href="/audit" className="hover:text-white">
                  Audit Log
                </Link>
              </nav>
            </div>
            {users.length > 0 && (
              <UserSwitcher users={users} activeUserId={activeUser?.id ?? null} />
            )}
          </div>
        </header>
        <main className="mx-auto max-w-6xl px-6 py-8">{children}</main>
      </body>
    </html>
  );
}
