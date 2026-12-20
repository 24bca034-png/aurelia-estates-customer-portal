'use client';

import { useState } from 'react';
import Image from 'next/image';
import { Calendar, Edit3, Mail, MapPin, Phone, Save, Shield, User, X } from 'lucide-react';
import { PortalShell } from '@/components/layout/PortalShell';
import { useAuth } from '@/components/layout/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { InlineAlert } from '@/components/ui/StateMessage';
import { formatDate } from '@/utils/formatters';

export default function ProfilePage() {
  const { user, updateUserProfile } = useAuth();
  const isDemoAccount = user?.id === 'CUST-10482';
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [alert, setAlert] = useState({ type: '', message: '' });

  const [form, setForm] = useState(() => ({
    fullName: user?.fullName || '',
    email: user?.email || '',
    phone: user?.phone || '',
    address: user?.address || '',
  }));

  const handleCancel = () => {
    if (user) {
      setForm({
        fullName: user.fullName || '',
        email: user.email || '',
        phone: user.phone || '',
        address: user.address || '',
      });
    }
    setIsEditing(false);
    setAlert({ type: '', message: '' });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setAlert({ type: '', message: '' });

    if (!form.fullName.trim() || form.fullName.trim().length < 2) {
      setAlert({ type: 'error', message: 'Please enter a valid full name (at least 2 characters).' });
      return;
    }
    if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setAlert({ type: 'error', message: 'Please enter a valid email address.' });
      return;
    }
    const phoneDigits = form.phone.replace(/\D/g, '');
    if (!form.phone.trim() || phoneDigits.length < 7) {
      setAlert({ type: 'error', message: 'Please enter a valid phone number (at least 7 digits).' });
      return;
    }

    setIsSaving(true);
    try {
      await updateUserProfile(form);
      setIsEditing(false);
      setAlert({
        type: 'success',
        message: 'Profile updated in your frontend session.',
      });
    } catch {
      setAlert({
        type: 'error',
        message: 'Could not update profile. Please try again.',
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <PortalShell
      title="Customer Profile"
      subtitle="View and manage your personal contact details"
    >
      <div className="mx-auto max-w-3xl space-y-6">
        {alert.message && (
          <InlineAlert type={alert.type} message={alert.message} />
        )}

        <Card>
          <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <Image
                src={user?.avatarUrl}
                alt={user?.fullName || 'Customer profile photo'}
                width={64}
                height={64}
                className="h-16 w-16 rounded-full object-cover ring-2 ring-slate-200"
              />
              <div>
                <CardTitle className="text-lg">{user?.fullName}</CardTitle>
                <p className="text-xs text-slate-500">
                  {user?.accountTier} • Member ID {user?.id}
                </p>
              </div>
            </div>

            {!isEditing && (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  setIsEditing(true);
                  setAlert({ type: '', message: '' });
                }}
              >
                <Edit3 className="h-4 w-4" />
                Edit Profile
              </Button>
            )}
          </CardHeader>

          <CardContent>
            <form onSubmit={handleSave} className="space-y-5">
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="fullName"
                    className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-slate-700"
                  >
                    <User className="h-4 w-4 text-slate-400" />
                    Full Name
                  </label>
                  <input
                    id="fullName"
                    type="text"
                    autoComplete="name"
                    disabled={!isEditing}
                    value={form.fullName}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, fullName: e.target.value }))
                    }
                    className="w-full rounded-lg border border-slate-500 bg-white px-3.5 py-2.5 text-sm text-slate-900 disabled:bg-slate-50 disabled:text-slate-600 focus:border-blue-800 focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="profileEmail"
                    className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-slate-700"
                  >
                    <Mail className="h-4 w-4 text-slate-400" />
                    Email Address
                  </label>
                  <input
                    id="profileEmail"
                    type="email"
                    autoComplete="email"
                    readOnly={isDemoAccount}
                    disabled={!isEditing && !isDemoAccount}
                    aria-describedby={isDemoAccount ? 'demo-email-help' : undefined}
                    value={form.email}
                    onChange={(e) => {
                      if (isDemoAccount) return;
                      setForm((prev) => ({ ...prev, email: e.target.value }));
                    }}
                    className="w-full rounded-lg border border-slate-500 bg-white px-3.5 py-2.5 text-sm text-slate-900 read-only:bg-slate-50 read-only:text-slate-600 disabled:bg-slate-50 disabled:text-slate-600 focus:border-blue-800 focus:outline-none"
                  />
                  {isDemoAccount && (
                    <p id="demo-email-help" className="mt-1.5 text-xs text-slate-600">
                      The email address is fixed for this public demo account. You can still update your other profile details.
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="phone"
                    className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-slate-700"
                  >
                    <Phone className="h-4 w-4 text-slate-400" />
                    Phone Number
                  </label>
                  <input
                    id="phone"
                    type="tel"
                    autoComplete="tel"
                    disabled={!isEditing}
                    value={form.phone}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, phone: e.target.value }))
                    }
                    className="w-full rounded-lg border border-slate-500 bg-white px-3.5 py-2.5 text-sm text-slate-900 disabled:bg-slate-50 disabled:text-slate-600 focus:border-blue-800 focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="address"
                    className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-slate-700"
                  >
                    <MapPin className="h-4 w-4 text-slate-400" />
                    Mailing Address
                  </label>
                  <input
                    id="address"
                    type="text"
                    autoComplete="street-address"
                    disabled={!isEditing}
                    value={form.address}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, address: e.target.value }))
                    }
                    className="w-full rounded-lg border border-slate-500 bg-white px-3.5 py-2.5 text-sm text-slate-900 disabled:bg-slate-50 disabled:text-slate-600 focus:border-blue-800 focus:outline-none"
                  />
                </div>
              </div>

              {isEditing && (
                <div className="flex flex-wrap items-center justify-end gap-3 border-t border-slate-100 pt-4">
                  <Button
                    variant="secondary"
                    onClick={handleCancel}
                    disabled={isSaving}
                  >
                    <X className="h-4 w-4" />
                    Cancel
                  </Button>
                  <Button type="submit" disabled={isSaving}>
                    <Save className="h-4 w-4" />
                    {isSaving ? 'Saving...' : 'Save Changes'}
                  </Button>
                </div>
              )}
            </form>
          </CardContent>
        </Card>

        {/* Account Information Section */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Shield className="h-4 w-4 text-slate-500" />
              Account Information
            </CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-3">
            <div className="rounded-lg bg-slate-50 p-3.5">
              <span className="block text-xs text-slate-500">Customer ID</span>
              <span className="mt-0.5 block font-semibold text-slate-900">
                {user?.id}
              </span>
            </div>
            <div className="rounded-lg bg-slate-50 p-3.5">
              <span className="block text-xs text-slate-500">Account Tier</span>
              <span className="mt-0.5 block font-semibold text-slate-900">
                {user?.accountTier}
              </span>
            </div>
            <div className="rounded-lg bg-slate-50 p-3.5">
              <span className="flex items-center gap-1 text-xs text-slate-500">
                <Calendar className="h-3.5 w-3.5" />
                Member Since
              </span>
              <span className="mt-0.5 block font-semibold text-slate-900">
                {user?.memberSince ? formatDate(user.memberSince) : '—'}
              </span>
            </div>
          </CardContent>
        </Card>
      </div>
    </PortalShell>
  );
}
