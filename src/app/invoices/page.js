'use client';

import { useEffect, useState } from 'react';
import { Download, FileText } from 'lucide-react';
import { PortalShell } from '@/components/layout/PortalShell';
import { useAuth } from '@/components/layout/AuthContext';
import { api } from '@/services/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import {
  EmptyState,
  InlineAlert,
  LoadingState,
} from '@/components/ui/StateMessage';
import { formatCurrency, formatDate } from '@/utils/formatters';
import { downloadInvoicePdf } from '@/utils/pdfGenerator';

export default function InvoicesPage() {
  const { user } = useAuth();
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [downloadNotice, setDownloadNotice] = useState('');

  useEffect(() => {
    let active = true;
    api
      .getInvoices()
      .then((res) => {
        if (active) setInvoices(res);
      })
      .catch(() => {
        if (active) setError('Failed to load invoice history.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleDownload = (invoice) => {
    downloadInvoicePdf(invoice, user);
    setDownloadNotice(`Downloaded ${invoice.invoiceNumber}.pdf`);
    setTimeout(() => setDownloadNotice(''), 3500);
  };

  return (
    <PortalShell
      title="Invoices & Billing"
      subtitle="View your payment history and download official PDF invoices"
    >
      <div className="space-y-6">
        {downloadNotice && (
          <InlineAlert type="success" message={downloadNotice} />
        )}

        {loading ? (
          <LoadingState message="Loading your invoices..." />
        ) : error ? (
          <InlineAlert type="error" message={error} />
        ) : invoices.length === 0 ? (
          <EmptyState
            title="No invoices available"
            description="Your property reservation and installment invoices will appear here."
          />
        ) : (
          <Card className="overflow-hidden">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-4 w-4 text-slate-500" />
                Invoice History
              </CardTitle>
              <span className="text-xs text-slate-500">
                {invoices.length} records
              </span>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    <tr>
                      <th scope="col" className="px-6 py-3.5">Invoice #</th>
                      <th scope="col" className="px-6 py-3.5">Property</th>
                      <th scope="col" className="px-6 py-3.5">Invoice Date</th>
                      <th scope="col" className="px-6 py-3.5">Amount</th>
                      <th scope="col" className="px-6 py-3.5">Status</th>
                      <th scope="col" className="px-6 py-3.5 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {invoices.map((inv) => (
                      <tr
                        key={inv.id}
                        className="transition-colors hover:bg-slate-50/80"
                      >
                        <td className="whitespace-nowrap px-6 py-4 font-semibold text-slate-900">
                          {inv.invoiceNumber}
                        </td>
                        <td className="px-6 py-4">
                          <p className="font-medium text-slate-900">
                            {inv.propertyName}
                          </p>
                          <p className="text-xs text-slate-500">
                            Booking: {inv.bookingId}
                          </p>
                        </td>
                        <td className="whitespace-nowrap px-6 py-4 text-slate-600">
                          {formatDate(inv.date)}
                        </td>
                        <td className="whitespace-nowrap px-6 py-4 font-bold text-slate-900">
                          {formatCurrency(inv.amount)}
                        </td>
                        <td className="whitespace-nowrap px-6 py-4">
                          <Badge status={inv.status} />
                        </td>
                        <td className="whitespace-nowrap px-6 py-4 text-right">
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => handleDownload(inv)}
                            aria-label={`Download PDF for ${inv.invoiceNumber}`}
                          >
                            <Download className="h-3.5 w-3.5" />
                            Download PDF
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </PortalShell>
  );
}
