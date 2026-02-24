import type { Metadata } from 'next';
import { Navbar } from '@/components/Navbar';
import { Sidebar } from '@/components/Sidebar';
import { Toast } from '@/components/Toast';
import './globals.css';

export const metadata: Metadata = {
  title: 'Rust Server Manager',
  description: 'Manage your Rust servers with ease',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <div className="flex h-screen bg-dark-900">
          <Sidebar />
          <div className="flex flex-col flex-1 overflow-hidden">
            <Navbar />
            <main className="flex-1 overflow-auto bg-dark-900">
              {children}
            </main>
          </div>
          <Toast />
        </div>
      </body>
    </html>
  );
}
