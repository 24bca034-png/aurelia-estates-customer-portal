import { redirect } from 'next/navigation';
import { getServerSession } from '@/lib/session';

export const instant = false;

export const metadata = {
  title: 'Orders & Bookings | Aurelia Estates',
};

export default async function BookingsLayout({ children }) {
  const session = await getServerSession();
  if (!session) {
    redirect('/login');
  }
  return children;
}
