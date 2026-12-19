'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import {
  BedDouble,
  Calendar,
  Eye,
  MapPin,
  Maximize2,
  Phone,
  Search,
  UserCheck,
  X,
} from 'lucide-react';
import { PortalShell } from '@/components/layout/PortalShell';
import { api } from '@/services/api';
import { Card, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import {
  EmptyState,
  InlineAlert,
  LoadingState,
} from '@/components/ui/StateMessage';
import { formatCurrency, formatDate } from '@/utils/formatters';

const STATUS_FILTERS = ['All', 'Confirmed', 'Pending', 'Cancelled'];

export default function BookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedBooking, setSelectedBooking] = useState(null);
  const modalRef = useRef(null);
  const modalCloseBtnRef = useRef(null);
  const triggerBtnRef = useRef(null);

  useEffect(() => {
    let active = true;
    api
      .getBookings()
      .then((res) => {
        if (active) setBookings(res);
      })
      .catch(() => {
        if (active) setError('Unable to load your property bookings.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!selectedBooking) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    modalCloseBtnRef.current?.focus();

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setSelectedBooking(null);
        return;
      }
      if (e.key === 'Tab' && modalRef.current) {
        const focusable = modalRef.current.querySelectorAll(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
      triggerBtnRef.current?.focus();
    };
  }, [selectedBooking]);

  const filteredBookings = useMemo(() => {
    return bookings.filter((b) => {
      const matchesStatus =
        statusFilter === 'All' || b.status === statusFilter;
      const q = searchQuery.trim().toLowerCase();
      const matchesQuery =
        !q ||
        b.propertyName.toLowerCase().includes(q) ||
        b.location.toLowerCase().includes(q) ||
        b.id.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [bookings, searchQuery, statusFilter]);

  return (
    <PortalShell
      title="Orders & Bookings"
      subtitle="Track your property reservations, status, and booking history"
    >
      <div className="space-y-6">
        {/* Search & Filter Bar */}
        <Card>
          <CardContent className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1 sm:max-w-sm">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by property, location, or ID..."
                aria-label="Search bookings"
                className="w-full rounded-lg border border-slate-500 bg-white py-2 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-800 focus:outline-none"
              />
            </div>

            <div
              className="flex flex-wrap gap-2"
              role="group"
              aria-label="Filter bookings by status"
            >
              {STATUS_FILTERS.map((status) => {
                const active = statusFilter === status;
                return (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setStatusFilter(status)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#0f172a] text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {status}
                  </button>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Content */}
        {loading ? (
          <LoadingState message="Loading your bookings..." />
        ) : error ? (
          <InlineAlert type="error" message={error} />
        ) : filteredBookings.length === 0 ? (
          <EmptyState
            title="No matching bookings"
            description="Try adjusting your search query or status filter."
            action={
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  setSearchQuery('');
                  setStatusFilter('All');
                }}
              >
                Reset Filters
              </Button>
            }
          />
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {filteredBookings.map((booking) => (
              <Card key={booking.id} className="overflow-hidden">
                <div className="relative h-48 w-full bg-slate-200">
                  <Image
                    src={booking.image}
                    alt={booking.propertyName}
                    fill
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className="object-cover"
                  />
                  <div className="absolute top-3 right-3">
                    <Badge status={booking.status} className="shadow-xs" />
                  </div>
                </div>
                <CardContent className="space-y-4 p-5">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h2 className="text-base font-bold text-slate-900">
                        {booking.propertyName}
                      </h2>
                      <span className="shrink-0 text-base font-bold text-[#0f172a]">
                        {formatCurrency(booking.price)}
                      </span>
                    </div>
                    <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                      <MapPin className="h-3.5 w-3.5" />
                      {booking.location}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-3 rounded-lg bg-slate-50 p-3 text-xs">
                    <div>
                      <span className="block text-slate-600">Booking ID</span>
                      <span className="font-semibold text-slate-800">
                        {booking.id}
                      </span>
                    </div>
                    <div>
                      <span className="block text-slate-600">Booking Date</span>
                      <span className="font-semibold text-slate-800">
                        {formatDate(booking.bookingDate)}
                      </span>
                    </div>
                  </div>

                  <Button
                    variant="secondary"
                    className="w-full"
                    onClick={(e) => {
                      triggerBtnRef.current = e.currentTarget;
                      setSelectedBooking(booking);
                    }}
                  >
                    <Eye className="h-4 w-4" />
                    View Details
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Booking Details Modal */}
      {selectedBooking && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="booking-modal-title"
          aria-describedby="booking-modal-desc"
        >
          <div
            ref={modalRef}
            className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white shadow-xl"
          >
            <div className="relative h-56 w-full">
              <Image
                src={selectedBooking.image}
                alt={selectedBooking.propertyName}
                fill
                sizes="(max-width: 640px) 100vw, 576px"
                className="object-cover"
              />
              <button
                ref={modalCloseBtnRef}
                type="button"
                onClick={() => setSelectedBooking(null)}
                className="absolute top-3 right-3 rounded-full bg-white/90 p-2 text-slate-700 shadow-sm hover:bg-white cursor-pointer"
                aria-label="Close booking details"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-5 p-6">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h2
                    id="booking-modal-title"
                    className="text-xl font-bold text-slate-900"
                  >
                    {selectedBooking.propertyName}
                  </h2>
                  <p
                    id="booking-modal-desc"
                    className="mt-1 flex items-center gap-1.5 text-sm text-slate-500"
                  >
                    <MapPin className="h-4 w-4" />
                    {selectedBooking.location}
                  </p>
                </div>
                <Badge status={selectedBooking.status} />
              </div>

              <div className="grid grid-cols-3 gap-3 rounded-xl border border-slate-200 p-3.5 text-center text-xs">
                <div>
                  <BedDouble className="mx-auto mb-1 h-4 w-4 text-slate-500" />
                  <span className="font-semibold text-slate-900">
                    {selectedBooking.bedrooms} Beds / {selectedBooking.bathrooms} Baths
                  </span>
                </div>
                <div>
                  <Maximize2 className="mx-auto mb-1 h-4 w-4 text-slate-500" />
                  <span className="font-semibold text-slate-900">
                    {selectedBooking.areaSqFt.toLocaleString()} sq ft
                  </span>
                </div>
                <div>
                  <Calendar className="mx-auto mb-1 h-4 w-4 text-slate-500" />
                  <span className="font-semibold text-slate-900">
                    {formatDate(selectedBooking.bookingDate)}
                  </span>
                </div>
              </div>

              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-500">Booking ID</span>
                  <span className="font-semibold text-slate-900">
                    {selectedBooking.id}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Property Price</span>
                  <span className="font-bold text-slate-900">
                    {formatCurrency(selectedBooking.price)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Payment Plan</span>
                  <span className="font-medium text-slate-800">
                    {selectedBooking.paymentPlan}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Assigned Agent</span>
                  <span className="flex items-center gap-1.5 font-medium text-slate-800">
                    <UserCheck className="h-3.5 w-3.5 text-blue-700" />
                    {selectedBooking.agentName}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Agent Contact</span>
                  <span className="flex items-center gap-1.5 text-slate-700">
                    <Phone className="h-3.5 w-3.5 text-slate-400" />
                    {selectedBooking.agentPhone}
                  </span>
                </div>
              </div>

              {selectedBooking.notes && (
                <div className="rounded-lg bg-slate-50 p-3.5 text-xs text-slate-600">
                  <strong className="block text-slate-800">Notes:</strong>
                  {selectedBooking.notes}
                </div>
              )}

              <div className="flex justify-end pt-2">
                <Button onClick={() => setSelectedBooking(null)}>Close</Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </PortalShell>
  );
}
