"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Plus, Trash2, CheckCircle, Phone, Mail, Users, FileText } from "lucide-react";
import type { Activity, Customer } from "@/types/crm";

const TYPE_ICONS: Record<string, React.ReactNode> = {
  Call: <Phone className="h-4 w-4 text-blue-500" />,
  Email: <Mail className="h-4 w-4 text-yellow-500" />,
  Meeting: <Users className="h-4 w-4 text-purple-500" />,
  Note: <FileText className="h-4 w-4 text-zinc-500" />,
};

const STATUS_COLORS: Record<string, string> = {
  Pending: "bg-yellow-100 text-yellow-800",
  Done: "bg-green-100 text-green-800",
};

const ACTIVITY_TYPES = ["Call", "Email", "Meeting", "Note"] as const;

const EMPTY_FORM = {
  type: "Note" as Activity["type"],
  title: "",
  customer_id: "",
  status: "Pending" as Activity["status"],
  scheduled_at: "",
  notes: "",
};

export default function ActivitiesPage() {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [form, setForm] = useState({ ...EMPTY_FORM });
  const [saving, setSaving] = useState(false);

  async function loadData() {
    try {
      const [aRes, cRes] = await Promise.all([fetch("/api/activities"), fetch("/api/customers")]);
      const aData = aRes.ok ? await aRes.json() : [];
      const cData = cRes.ok ? await cRes.json() : [];
      setActivities(Array.isArray(aData) ? aData : []);
      setCustomers(Array.isArray(cData) ? cData : []);
    } catch {
      setActivities([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadData(); }, []);

  function openAdd() {
    setForm({ ...EMPTY_FORM });
    setDialogOpen(true);
  }

  async function handleSave() {
    setSaving(true);
    try {
      await fetch("/api/activities", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          customer_id: form.customer_id || null,
          scheduled_at: form.scheduled_at || null,
        }),
      });
      setDialogOpen(false);
      loadData();
    } finally {
      setSaving(false);
    }
  }

  async function markDone(id: string) {
    await fetch(`/api/activities/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "Done" }),
    });
    loadData();
  }

  async function handleDelete(id: string) {
    await fetch(`/api/activities/${id}`, { method: "DELETE" });
    setDeleteId(null);
    loadData();
  }

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Activities</h1>
        <Button onClick={openAdd} className="gap-2">
          <Plus className="h-4 w-4" /> Add Activity
        </Button>
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Type</TableHead>
              <TableHead>Title</TableHead>
              <TableHead>Customer</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow><TableCell colSpan={6} className="text-center py-8 text-muted-foreground">Loading...</TableCell></TableRow>
            ) : activities.length === 0 ? (
              <TableRow><TableCell colSpan={6} className="text-center py-8 text-muted-foreground">No activities yet</TableCell></TableRow>
            ) : activities.map((a) => (
              <TableRow key={a.id}>
                <TableCell>
                  <div className="flex items-center gap-2">
                    {TYPE_ICONS[a.type]}
                    <span className="text-sm text-muted-foreground">{a.type}</span>
                  </div>
                </TableCell>
                <TableCell className="font-medium">{a.title}</TableCell>
                <TableCell className="text-muted-foreground">
                  {(a.customer as any)?.name ?? customers.find((c) => c.id === a.customer_id)?.name ?? "—"}
                </TableCell>
                <TableCell className="text-muted-foreground text-sm">
                  {a.scheduled_at ? new Date(a.scheduled_at).toLocaleDateString() : new Date(a.created_at).toLocaleDateString()}
                </TableCell>
                <TableCell>
                  <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${STATUS_COLORS[a.status] ?? ""}`}>
                    {a.status}
                  </span>
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-2">
                    {a.status === "Pending" && (
                      <Button variant="ghost" size="sm" title="Mark as Done" onClick={() => markDone(a.id)}>
                        <CheckCircle className="h-4 w-4 text-green-600" />
                      </Button>
                    )}
                    <Button variant="ghost" size="sm" onClick={() => setDeleteId(a.id)}>
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* Add Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Add Activity</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1">
              <Label>Type</Label>
              <select
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value as Activity["type"] })}
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              >
                {ACTIVITY_TYPES.map((t) => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div className="space-y-1">
              <Label>Title *</Label>
              <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Activity title" />
            </div>
            <div className="space-y-1">
              <Label>Customer</Label>
              <select
                value={form.customer_id}
                onChange={(e) => setForm({ ...form, customer_id: e.target.value })}
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              >
                <option value="">— None —</option>
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <Label>Scheduled At</Label>
              <Input value={form.scheduled_at} onChange={(e) => setForm({ ...form, scheduled_at: e.target.value })} type="datetime-local" />
            </div>
            <div className="space-y-1">
              <Label>Status</Label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value as Activity["status"] })}
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              >
                <option>Pending</option>
                <option>Done</option>
              </select>
            </div>
            <div className="space-y-1">
              <Label>Notes</Label>
              <Input value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Optional notes" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleSave} disabled={saving || !form.title}>
              {saving ? "Saving..." : "Add Activity"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirm */}
      <Dialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader><DialogTitle>Delete Activity</DialogTitle></DialogHeader>
          <p className="text-sm text-muted-foreground">Are you sure? This cannot be undone.</p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteId(null)}>Cancel</Button>
            <Button variant="destructive" onClick={() => deleteId && handleDelete(deleteId)}>Delete</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
