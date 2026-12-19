'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  Activity,
  ArrowRight,
  Building2,
  CalendarCheck,
  Clock,
  CreditCard,
  FileText,
  MapPin,
} from 'lucide-react';
import { PortalShell } from '@/components/layout/PortalShell';
import { useAuth } from '@/components/layout/AuthContext';
import { api } from '@/services/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { LoadingState, InlineAlert } from '@/components/ui/StateMessage';
import { formatCurrency, formatDate } from '@/utils/formatters';

export default function DashboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    api
      .getDashboardData()
      .then((res) => {
        if (active) setData(res);
      })
      .catch(() => {
        if (active) setError('Failed to load dashboard overview.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const bookings = data?.bookings || [];
  const invoices = data?.invoices || [];
  const activities = data?.activities || [];

  const totalBookings = bookings.length;
  const activeBookings = bookings.filter(
    (b) => b.status === 'Confirmed' || b.status === 'Pending'
  ).length;
  const pendingPayments = invoices
    .filter((inv) => inv.status === 'Pending')
    .reduce((sum, inv) => sum + inv.amount, 0);
  const totalInvoices = invoices.length;

  const stats = [
    {
      label: 'Total Bookings',
      value: totalBookings,
      icon: Building2,
      accent: 'bg-blue-50 text-blue-700',
    },
    {
      label: 'Active Bookings',
      value: activeBookings,
      icon: CalendarCheck,
      accent: 'bg-emerald-50 text-emerald-700',
    },
    {
      label: 'Pending Payments',
      value: formatCurrency(pendingPayments),
      icon: CreditCard,
      accent: 'bg-amber-50 text-amber-700',
    },
    {
      label: 'Total Invoices',
      value: totalInvoices,
      icon: FileText,
      accent: 'bg-slate-100 text-slate-700',
    },
  ];

  return (
    <PortalShell
      title="Customer Dashboard"
      subtitle="Overview of your real estate portfolio, bookings, and billing"
    >
      {loading ? (
        <LoadingState message="Loading your dashboard..." />
      ) : error ? (
        <InlineAlert type="error" message={error} />
      ) : (
        <div className="space-y-6">
          {/* Welcome & Profile Summary Banner */}
          <Card className="overflow-hidden border-0 bg-gradient-to-r from-[#0f172a] to-[#1e293b] text-white">
            <CardContent className="flex flex-col justify-between gap-4 p-6 sm:flex-row sm:items-center">
              <div className="flex items-center gap-4">
                <Image
                  src={user?.avatarUrl}
                  alt=""
                  width={56}
                  height={56}
                  className="h-14 w-14 rounded-full object-cover ring-2 ring-white/20"
                />
                <div>
                  <p className="text-xs font-medium uppercase tracking-wider text-blue-300">
                    Welcome back
                  </p>
                  <h2 className="text-xl font-bold sm:text-2xl">
                    {user?.fullName}
                  </h2>
                  <p className="text-sm text-slate-300">
                    {user?.email} • {user?.accountTier}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <Link
                  href="/bookings"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-white px-4 py-2 text-xs font-semibold text-slate-900 transition-colors hover:bg-slate-100"
                >
                  View Bookings
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <Link
                  href="/profile"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-white/10"
                >
                  Manage Profile
                </Link>
                <Link
                  href="/invoices"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-white/10"
                >
                  View Invoices
                </Link>
                <Link
                  href="/support"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-white/10"
                >
                  Customer Support
                </Link>
              </div>
            </CardContent>
          </Card>

          {/* KPI Cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map((stat) => {
              const Icon = stat.icon;
              return (
                <Card key={stat.label}>
                  <CardContent className="flex items-center justify-between p-5">
                    <div>
                      <p className="text-xs font-medium text-slate-500">
                        {stat.label}
                      </p>
                      <p className="mt-1 text-2xl font-bold text-slate-900">
                        {stat.value}
                      </p>
                    </div>
                    <div
                      className={`flex h-11 w-11 items-center justify-center rounded-xl ${stat.accent}`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* Recent Bookings & Recent Activities */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <Card className="lg:col-span-2">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Recent Bookings</CardTitle>
                <Link
                  href="/bookings"
                  className="text-xs font-medium text-blue-800 hover:underline"
                >
                  View all
                </Link>
              </CardHeader>
              <CardContent className="divide-y divide-slate-100 p-0">
                {bookings.slice(0, 3).map((booking) => (
                  <div
                    key={booking.id}
                    className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex items-center gap-3.5">
                      <Image
                        src={booking.image}
                        alt={booking.propertyName}
                        width={80}
                        height={56}
                        className="h-14 w-20 shrink-0 rounded-lg object-cover"
                      />
                      <div>
                        <p className="text-sm font-semibold text-slate-900">
                          {booking.propertyName}
                        </p>
                        <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-500">
                          <MapPin className="h-3 w-3" />
                          {booking.location} • {booking.id}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-600">
                          Booked {formatDate(booking.bookingDate)}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                      <span className="text-sm font-bold text-slate-900">
                        {formatCurrency(booking.price)}
                      </span>
                      <Badge status={booking.status} />
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Recent Activities</CardTitle>
                <Activity className="h-4 w-4 text-slate-400" />
              </CardHeader>
              <CardContent className="space-y-4">
                {activities.map((item) => (
                  <div key={item.id} className="flex gap-3">
                    <div className="mt-1 flex h-2 w-2 shrink-0 rounded-full bg-blue-700" />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-slate-900">
                        {item.title}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {item.description}
                      </p>
                      <p className="mt-1 flex items-center gap-1 text-[11px] text-slate-600">
                        <Clock className="h-3 w-3" />
                        {item.time}
                      </p>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </PortalShell>
  );
}
