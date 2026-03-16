"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Users, Briefcase, Activity, TrendingUp } from "lucide-react";
import type { Customer, Activity as ActivityType } from "@/types/crm";

const MOCK_CUSTOMERS: Customer[] = [
  { id: "1", name: "Alice Johnson", email: "alice@example.com", company: "Acme Corp", status: "Active", created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
  { id: "2", name: "Bob Smith", email: "bob@example.com", company: "Globex", status: "Lead", created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
  { id: "3", name: "Carol White", email: "carol@example.com", company: "Initech", status: "Active", created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
];

const MOCK_ACTIVITIES: ActivityType[] = [
  { id: "1", type: "Call", title: "Follow-up call with Alice", status: "Pending", created_at: new Date().toISOString() },
  { id: "2", type: "Email", title: "Send proposal to Bob", status: "Done", created_at: new Date().toISOString() },
  { id: "3", type: "Meeting", title: "Onboarding meeting - Carol", status: "Pending", created_at: new Date().toISOString() },
];

const statusColors: Record<string, string> = {
  Active: "bg-green-100 text-green-800",
  Lead: "bg-blue-100 text-blue-800",
  Inactive: "bg-zinc-100 text-zinc-800",
};

const activityStatusColors: Record<string, string> = {
  Pending: "bg-yellow-100 text-yellow-800",
  Done: "bg-green-100 text-green-800",
};

export default function DashboardPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [activities, setActivities] = useState<ActivityType[]>([]);
  const [totalDealsValue, setTotalDealsValue] = useState(0);
  const [openActivities, setOpenActivities] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const [cRes, dRes, aRes] = await Promise.all([
          fetch("/api/customers"),
          fetch("/api/deals"),
          fetch("/api/activities"),
        ]);

        const cData = cRes.ok ? await cRes.json() : MOCK_CUSTOMERS;
        const dData = dRes.ok ? await dRes.json() : [];
        const aData = aRes.ok ? await aRes.json() : MOCK_ACTIVITIES;

        const customerList = Array.isArray(cData) ? cData : MOCK_CUSTOMERS;
        const dealList = Array.isArray(dData) ? dData : [];
        const activityList = Array.isArray(aData) ? aData : MOCK_ACTIVITIES;

        setCustomers(customerList.slice(0, 5));
        setActivities(activityList.slice(0, 5));
        setTotalDealsValue(dealList.reduce((sum: number, d: any) => sum + (d.value || 0), 0));
        setOpenActivities(activityList.filter((a: any) => a.status === "Pending").length);
      } catch {
        setCustomers(MOCK_CUSTOMERS);
        setActivities(MOCK_ACTIVITIES);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const thisMonth = customers.filter((c) => {
    const d = new Date(c.created_at);
    const now = new Date();
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  }).length;

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-6">Dashboard</h1>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Customers</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{loading ? "—" : customers.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">New This Month</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{loading ? "—" : thisMonth}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Deals Value</CardTitle>
            <Briefcase className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {loading ? "—" : `$${totalDealsValue.toLocaleString()}`}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Open Activities</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{loading ? "—" : openActivities}</div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Customers */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base">Recent Customers</CardTitle>
            <Link href="/customers" className="text-sm text-muted-foreground hover:underline">View all</Link>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Company</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {customers.map((c) => (
                  <TableRow key={c.id}>
                    <TableCell>
                      <Link href={`/customers/${c.id}`} className="hover:underline font-medium">{c.name}</Link>
                    </TableCell>
                    <TableCell className="text-muted-foreground">{c.company || "—"}</TableCell>
                    <TableCell>
                      <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${statusColors[c.status] ?? ""}`}>
                        {c.status}
                      </span>
                    </TableCell>
                  </TableRow>
                ))}
                {customers.length === 0 && (
                  <TableRow><TableCell colSpan={3} className="text-center text-muted-foreground">No customers yet</TableCell></TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Recent Activities */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base">Recent Activities</CardTitle>
            <Link href="/activities" className="text-sm text-muted-foreground hover:underline">View all</Link>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Title</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {activities.map((a) => (
                  <TableRow key={a.id}>
                    <TableCell className="font-medium">{a.title}</TableCell>
                    <TableCell className="text-muted-foreground">{a.type}</TableCell>
                    <TableCell>
                      <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${activityStatusColors[a.status] ?? ""}`}>
                        {a.status}
                      </span>
                    </TableCell>
                  </TableRow>
                ))}
                {activities.length === 0 && (
                  <TableRow><TableCell colSpan={3} className="text-center text-muted-foreground">No activities yet</TableCell></TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
