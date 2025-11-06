'use client';
import React, { useEffect, useState } from 'react';
import { useAuthStore } from '@/store/userStore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Modal } from '@/components/ui/modal';
import { toast } from 'sonner';
import * as z from 'zod';
import { getInitialBookingAmount, updatePaymentAmount } from '@/api/payment-amount-query';

const amountSchema = z.object({
  amount: z.number({ invalid_type_error: 'Amount is required' }).min(1, 'Amount must be at least 1'),
  isActive: z.boolean()
});

export function InitialBookingAmountCard() {
  const { user } = useAuthStore();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<{
    id: string;
    amount: number;
    isActive: boolean;
    updatedAt?: string;
    updater?: any;
  } | null>(null);
  const [editOpen, setEditOpen] = useState(false);
  const [form, setForm] = useState<{ amount: number; isActive: boolean }>({ amount: 0, isActive: true });
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Fetch current amount on mount
  useEffect(() => {
    setLoading(true);
    setError(null);
    getInitialBookingAmount()
      .then((d) => {
        setData(d);
        setForm({ amount: d.amount, isActive: d.isActive });
      })
      .catch(() => setError('Failed to load initial booking amount'))
      .finally(() => setLoading(false));
  }, []);

  // Access control
  const isSuperAdmin = user?.role?.name === 'SUPER_ADMIN';

  // Handlers
  const handleEdit = () => {
    setForm({ amount: data?.amount || 0, isActive: data?.isActive ?? true });
    setFormError(null);
    setEditOpen(true);
  };

  const handleCancel = () => {
    setEditOpen(false);
    setFormError(null);
  };

  const handleSave = async () => {
    setFormError(null);
    const parsed = amountSchema.safeParse(form);
    if (!parsed.success) {
      setFormError(parsed.error.errors[0].message);
      return;
    }
    setSaving(true);
    try {
      await updatePaymentAmount(data!.id, { amount: form.amount, isActive: form.isActive });
      setData((prev) => (prev ? { ...prev, amount: form.amount, isActive: form.isActive } : prev));
      toast.success('Initial booking amount updated');
      setEditOpen(false);
    } catch (e) {
      toast.error('Failed to update amount');
    } finally {
      setSaving(false);
    }
  };

  // UI
  if (loading) {
    return <div className="p-4">Loading...</div>;
  }
  if (error) {
    return <div className="p-4 text-red-500">{error}</div>;
  }
  if (!data) {
    return <div className="p-4">No data found.</div>;
  }

  return (
    <div className="rounded-lg border bg-background p-6 shadow">
      <div className="mb-2 flex items-center justify-between">
        <div className="text-lg font-semibold">Initial Booking Amount</div>
        {isSuperAdmin && (
          <Button size="sm" onClick={handleEdit}>
            Edit
          </Button>
        )}
      </div>
      <div className="mb-1 text-2xl font-bold">₹{data.amount.toLocaleString()}</div>
      <div className="mb-2 text-sm text-muted-foreground">Status: {data.isActive ? 'Active' : 'Inactive'}</div>
      {data.updatedAt && <div className="text-xs text-muted-foreground">Last updated: {new Date(data.updatedAt).toLocaleString()}</div>}
      <Modal isOpen={editOpen} onClose={handleCancel} title="Edit Initial Booking Amount">
        <div className="mt-4 space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium">Amount (₹)</label>
            <Input type="number" min={1} value={form.amount.toString()} onChange={(e) => setForm((f) => ({ ...f, amount: Number(e.target.value) }))} disabled={saving} />
          </div>
          <div className="flex items-center gap-2">
            <Switch checked={form.isActive} onCheckedChange={(v) => setForm((f) => ({ ...f, isActive: v as boolean }))} disabled={saving} />
            <span>{form.isActive ? 'Active' : 'Inactive'}</span>
          </div>
          {formError && <div className="text-sm text-red-500">{formError}</div>}
        </div>
        <div className="mt-6 flex justify-end gap-2">
          <Button variant="outline" onClick={handleCancel} disabled={saving}>
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={saving}>
            {saving ? 'Saving...' : 'Save'}
          </Button>
        </div>
      </Modal>
    </div>
  );
}
