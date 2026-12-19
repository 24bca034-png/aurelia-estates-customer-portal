import { jsPDF } from 'jspdf';
import { formatCurrency, formatDate } from './formatters';

/**
 * Generates and downloads a real PDF invoice on the client side using jsPDF.
 */
export function downloadInvoicePdf(invoice, customer) {
  const doc = new jsPDF();

  // Navy header bar
  doc.setFillColor(15, 23, 42); // #0f172a
  doc.rect(0, 0, 210, 36, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(20);
  doc.setFont('helvetica', 'bold');
  doc.text('AURELIA ESTATES', 20, 18);

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text('Customer Account Portal — Official Invoice', 20, 26);

  // Invoice Title & Meta
  doc.setTextColor(15, 23, 42);
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text(`INVOICE ${invoice.invoiceNumber}`, 20, 52);

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105);
  doc.text(`Issue Date: ${formatDate(invoice.date)}`, 20, 60);
  doc.text(`Due Date: ${formatDate(invoice.dueDate)}`, 20, 66);
  doc.text(`Status: ${invoice.status}`, 20, 72);

  // Billed To
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.text('Billed To:', 120, 52);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105);
  doc.text(customer?.fullName || 'Valued Customer', 120, 60);
  doc.text(customer?.email || '', 120, 66);
  doc.text(customer?.phone || '', 120, 72);

  // Divider
  doc.setDrawColor(226, 232, 240);
  doc.line(20, 82, 190, 82);

  // Table Header
  doc.setFillColor(248, 250, 252);
  doc.rect(20, 88, 170, 10, 'F');
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.text('Description', 24, 95);
  doc.text('Booking ID', 110, 95);
  doc.text('Amount', 160, 95);

  // Table Row
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(51, 65, 85);
  doc.text(invoice.propertyName, 24, 108);
  doc.text(invoice.bookingId, 110, 108);
  doc.text(formatCurrency(invoice.amount), 160, 108);

  doc.setFontSize(9);
  doc.setTextColor(100, 116, 139);
  doc.text(invoice.description || 'Property reservation & installment payment', 24, 115);

  // Total
  doc.setDrawColor(226, 232, 240);
  doc.line(20, 128, 190, 128);
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(15, 23, 42);
  doc.text('Total Amount:', 120, 140);
  doc.text(formatCurrency(invoice.amount), 160, 140);

  // Footer
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(148, 163, 184);
  doc.text('Thank you for choosing Aurelia Estates. For billing inquiries, contact billing@aureliaestates.com.', 20, 275);

  doc.save(`${invoice.invoiceNumber}.pdf`);
}
