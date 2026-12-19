'use client';

import { useEffect, useState } from 'react';
import { HeadphonesIcon, Send } from 'lucide-react';
import { PortalShell } from '@/components/layout/PortalShell';
import { api } from '@/services/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import {
  EmptyState,
  InlineAlert,
  LoadingState,
} from '@/components/ui/StateMessage';
import { formatDate } from '@/utils/formatters';

const CATEGORIES = [
  'Property Viewing',
  'Billing & Invoices',
  'Documentation',
  'Maintenance & Handover',
  'General Inquiry',
];

export default function SupportPage() {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [alert, setAlert] = useState({ type: '', message: '' });

  const [subject, setSubject] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [message, setMessage] = useState('');

  useEffect(() => {
    let active = true;
    api
      .getSupportTickets()
      .then((res) => {
        if (active) setTickets(res);
      })
      .catch(() => {
        if (active) {
          setAlert({
            type: 'error',
            message: 'Unable to load support ticket history.',
          });
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setAlert({ type: '', message: '' });

    if (!subject.trim() || subject.trim().length < 4) {
      setAlert({
        type: 'error',
        message: 'Please enter a subject (at least 4 characters).',
      });
      return;
    }
    if (!message.trim() || message.trim().length < 10) {
      setAlert({
        type: 'error',
        message: 'Please describe your request (at least 10 characters).',
      });
      return;
    }

    setSubmitting(true);
    try {
      const created = await api.createSupportTicket({
        subject: subject.trim(),
        category,
        message: message.trim(),
      });
      setTickets((prev) => [created, ...prev]);
      setSubject('');
      setMessage('');
      setAlert({
        type: 'success',
        message: `Support request ${created.id} submitted (frontend demo).`,
      });
    } catch {
      setAlert({
        type: 'error',
        message: 'Failed to submit support request. Please try again.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PortalShell
      title="Customer Support"
      subtitle="Submit a new inquiry or track your existing support tickets"
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        {/* Support Request Form */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <HeadphonesIcon className="h-4 w-4 text-slate-500" />
              New Support Request
            </CardTitle>
          </CardHeader>
          <CardContent>
            {alert.message && (
              <InlineAlert
                type={alert.type}
                message={alert.message}
                className="mb-4"
              />
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="support-subject"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  Subject
                </label>
                <input
                  id="support-subject"
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="e.g., Question about closing documents"
                  className="w-full rounded-lg border border-slate-500 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-800 focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="support-category"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  Category
                </label>
                <select
                  id="support-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full rounded-lg border border-slate-500 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-800 focus:outline-none"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="support-message"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  Message
                </label>
                <textarea
                  id="support-message"
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Describe how our client concierge team can help..."
                  className="w-full rounded-lg border border-slate-500 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-800 focus:outline-none"
                />
              </div>

              <Button type="submit" disabled={submitting} className="w-full">
                <Send className="h-4 w-4" />
                {submitting ? 'Submitting...' : 'Submit Request'}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Support Ticket History */}
        <Card className="lg:col-span-3">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Support Ticket History</CardTitle>
            <span className="text-xs text-slate-500">
              {tickets.length} tickets
            </span>
          </CardHeader>
          <CardContent className="space-y-4">
            {loading ? (
              <LoadingState message="Loading support tickets..." />
            ) : tickets.length === 0 ? (
              <EmptyState
                title="No support tickets yet"
                description="Use the form to contact our customer support team."
              />
            ) : (
              tickets.map((ticket) => (
                <div
                  key={ticket.id}
                  className="rounded-xl border border-slate-200 p-4 transition-colors hover:bg-slate-50/70"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <span className="text-xs font-semibold text-blue-800">
                        {ticket.id} • {ticket.category}
                      </span>
                      <h3 className="mt-0.5 text-sm font-bold text-slate-900">
                        {ticket.subject}
                      </h3>
                    </div>
                    <Badge status={ticket.status} />
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600">
                    {ticket.message}
                  </p>
                  <p className="mt-3 text-[11px] text-slate-600">
                    Submitted on {formatDate(ticket.createdAt)}
                  </p>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </PortalShell>
  );
}
