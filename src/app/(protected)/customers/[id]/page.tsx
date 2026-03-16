"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Pencil } from "lucide-react";
import type { Customer, Deal, Activity } from "@/types/crm";

const STATUS_COLORS: Record<string, string> = {
  Active: "bg-green-100 text-green-800",
  Lead: "bg-blue-100 text-blue-800",
  Inactive: "bg-zinc-100 text-zinc-800",
};

const STAGE_COLORS: Record<string, string> = {
  Lead: "bg-blue-100 text-blue-800",
  Prospect: "bg-yellow-100 text-yellow-800",
  Proposal: "bg-orange-100 text-orange-800",
  Negotiation: "bg-purple-100 text-purple-800",
  Won: "bg-green-100 text-green-800",
  Lost: "bg-red-100 text-red-800",
};

const ACTIVITY_TYPE_COLORS: Record<string, string> = {
  Call: "bg-blue-100 text-blue-800",
  Email: "bg-yellow-100 text-yellow-800",
  Meeting: "bg-purple-100 text-purple-800",
  Note: "bg-zinc-100 text-zinc-800",
};

export default function CustomerDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const [customer, setCustomer] = useState<Customer | null>(null);
  const [deals, setDeals] = useState<Deal[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const [cRes, dRes, aRes] = await Promise.all([
          fetch(`/api/customers/${id}`),
          fetch("/api/deals"),
          fetch("/api/activities"),
        ]);
        if (cRes.ok) setCustomer(await cRes.json());
        if (dRes.ok) {
          const allDeals: Deal[] = await dRes.json();
          setDeals(allDeals.filter((d) => d.customer_id === id));
        }
        if (aRes.ok) {
          const allActivities: Activity[] = await aRes.json();
          setActivities(allActivities.filter((a) => a.customer_id === id));
        }
      } catch {
        // ignore
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id]);

  if (loading) {
    return <div className="p-8 text-muted-foreground">Loading...</div>;
  }

  if (!customer) {
    return (
      <div className="p-8">
        <p className="text-muted-foreground">Customer not found.</p>
        <Link href="/customers"><Button variant="outline" className="mt-4 gap-2"><ArrowLeft className="h-4 w-4" />Back</Button></Link>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-4xl">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Link href="/customers">
            <Button variant="outline" size="sm" className="gap-2">
              <ArrowLeft className="h-4 w-4" /> Back
            </Button>
          </Link>
          <h1 className="text-2xl font-bold">{customer.name}</h1>
          <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${STATUS_COLORS[customer.status] ?? ""}`}>
            {customer.status}
          </span>
        </div>
        <Button variant="outline" size="sm" className="gap-2" onClick={() => router.push("/customers")}>
          <Pencil className="h-4 w-4" /> Edit
        </Button>
      </div>

      {/* Customer Info */}
      <Card className="mb-6">
        <CardHeader><CardTitle className="text-base">Customer Info</CardTitle></CardHeader>
        <CardContent className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-muted-foreground">Email</p>
            <p className="font-medium">{customer.email || "—"}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Phone</p>
            <p className="font-medium">{customer.phone || "—"}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Company</p>
            <p className="font-medium">{customer.company || "—"}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Created</p>
            <p className="font-medium">{new Date(customer.created_at).toLocaleDateString()}</p>
          </div>
          {customer.notes && (
            <div className="col-span-2">
              <p className="text-muted-foreground">Notes</p>
              <p className="font-medium">{customer.notes}</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Related Deals */}
      <Card className="mb-6">
        <CardHeader><CardTitle className="text-base">Deals ({deals.length})</CardTitle></CardHeader>
        <CardContent>
          {deals.length === 0 ? (
            <p className="text-muted-foreground text-sm">No deals associated.</p>
          ) : (
            <div className="space-y-2">
              {deals.map((d) => (
                <div key={d.id} className="flex items-center justify-between rounded-md border p-3 text-sm">
                  <div>
                    <p className="font-medium">{d.title}</p>
                    {d.close_date && <p className="text-muted-foreground text-xs">Close: {d.close_date}</p>}
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-semibold">${Number(d.value).toLocaleString()}</span>
                    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${STAGE_COLORS[d.stage] ?? ""}`}>
                      {d.stage}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Activity Timeline */}
      <Card>
        <CardHeader><CardTitle className="text-base">Activity Timeline ({activities.length})</CardTitle></CardHeader>
        <CardContent>
          {activities.length === 0 ? (
            <p className="text-muted-foreground text-sm">No activities recorded.</p>
          ) : (
            <div className="space-y-3">
              {activities.map((a) => (
                <div key={a.id} className="flex gap-3 text-sm">
                  <div className="mt-0.5">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${ACTIVITY_TYPE_COLORS[a.type] ?? ""}`}>
                      {a.type}
                    </span>
                  </div>
                  <div className="flex-1">
                    <p className="font-medium">{a.title}</p>
                    {a.notes && <p className="text-muted-foreground text-xs">{a.notes}</p>}
                    <p className="text-muted-foreground text-xs">{new Date(a.created_at).toLocaleDateString()}</p>
                  </div>
                  <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium self-start ${a.status === "Done" ? "bg-green-100 text-green-800" : "bg-yellow-100 text-yellow-800"}`}>
                    {a.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
