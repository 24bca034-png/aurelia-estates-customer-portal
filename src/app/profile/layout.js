import { redirect } from 'next/navigation';
import { getServerSession } from '@/lib/session';

export const instant = false;

export const metadata = {
  title: 'My Profile | Aurelia Estates',
};

export default async function ProfileLayout({ children }) {
  const session = await getServerSession();
  if (!session) {
    redirect('/login');
  }
  return children;
}
