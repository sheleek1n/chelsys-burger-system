import { useState, useEffect } from 'react';
import { DataTable } from './DataTable';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { PhilippinePeso, TrendingUp, Calendar } from 'lucide-react';
import type { SalesReportRow } from '../types';

type ReportType = 'daily' | 'weekly' | 'monthly';

export function FinancialReports() {
  const [reports, setReports] = useState<SalesReportRow[]>([]);
  const [reportType, setReportType] = useState<ReportType>('daily');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    window.electronAPI
      .getSalesReport(reportType)
      .then((data) => {
        setReports(data);
      })
      .finally(() => setLoading(false));
  }, [reportType]);

  const columns = [
    { key: 'date', label: 'Date', sortable: true },
    {
      key: 'totalOrders',
      label: 'Total Orders',
      sortable: true,
      render: (val: number) => val.toLocaleString(),
    },
    {
      key: 'totalRevenue',
      label: 'Gross Revenue',
      sortable: true,
      render: (val: number) => `₱${Number(val).toFixed(2)}`,
    },
  ];

  const totalRevenue = reports.reduce((sum, r) => sum + r.totalRevenue, 0);
  const totalOrders = reports.reduce((sum, r) => sum + r.totalOrders, 0);
  const latestRow = reports[0];

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1>Financial Reports</h1>
        <p className="text-gray-600">View sales data and revenue by period</p>
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <Label className="text-sm font-medium">Report type</Label>
        <Select
          value={reportType}
          onValueChange={(v) => setReportType(v as ReportType)}
        >
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Select type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="daily">Daily</SelectItem>
            <SelectItem value="weekly">Weekly</SelectItem>
            <SelectItem value="monthly">Monthly</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2">
              <PhilippinePeso className="h-5 w-5 text-green-600" />
              Total Revenue
            </CardTitle>
            <CardDescription>Sum of gross revenue in this report</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-2xl text-green-600">
              {loading ? '—' : `₱${totalRevenue.toFixed(2)}`}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-muted-foreground" />
              Total Orders
            </CardTitle>
            <CardDescription>Sum of orders in this report</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-2xl">
              {loading ? '—' : totalOrders.toLocaleString()}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-muted-foreground" />
              Latest Period
            </CardTitle>
            <CardDescription>
              {reportType === 'daily' ? 'Most recent day' : reportType === 'weekly' ? 'Most recent week' : 'Most recent month'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-2xl">
              {loading || !latestRow
                ? '—'
                : `₱${latestRow.totalRevenue.toFixed(2)}`}
            </div>
            {latestRow && (
              <p className="text-sm text-muted-foreground mt-1">{latestRow.date}</p>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Sales Report</CardTitle>
          <CardDescription>
            {reportType === 'daily' && 'Revenue and order count by day'}
            {reportType === 'weekly' && 'Revenue and order count by week'}
            {reportType === 'monthly' && 'Revenue and order count by month'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="py-8 text-center text-muted-foreground">Loading…</div>
          ) : (
            <DataTable
              data={reports}
              columns={columns}
              searchPlaceholder="Search by date..."
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
