import './globals.css';
import { AuthProvider } from '@/components/layout/AuthContext';

export const metadata = {
  title: 'Aurelia Estates | Customer Account Portal',
  description:
    'Manage your real estate bookings, invoices, profile, and support requests in one modern customer portal.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#f4f6f9] text-slate-900 antialiased">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
