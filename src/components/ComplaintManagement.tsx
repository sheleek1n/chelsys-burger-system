import { useState } from 'react';
import { DataTable } from './DataTable';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from './ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Complaint, ComplaintStatus } from '../types/schema';

const mockComplaintData: Complaint[] = [
  { ComplaintID: 1, CustomerName: 'Alice Johnson', Description: 'Food was cold when delivered', ReceivedByStaffID: 2, Status: ComplaintStatus.Resolved, DateReceived: '2025-11-05' },
  { ComplaintID: 2, CustomerName: 'Bob Smith', Description: 'Missing items in order', ReceivedByStaffID: 2, Status: ComplaintStatus.InProgress, DateReceived: '2025-11-08' },
  { ComplaintID: 3, CustomerName: 'Carol White', Description: 'Wrong order received', ReceivedByStaffID: 1, Status: ComplaintStatus.Open, DateReceived: '2025-11-09' },
];

export function ComplaintManagement() {
  const [complaints, setComplaints] = useState<Complaint[]>(mockComplaintData);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingComplaint, setEditingComplaint] = useState<Complaint | null>(null);

  const columns = [
    { key: 'ComplaintID', label: 'Complaint ID (PK)', sortable: true },
    { key: 'CustomerName', label: 'Customer Name', sortable: true },
    { key: 'Description', label: 'Description' },
    { key: 'ReceivedByStaffID', label: 'Received By (FK)', sortable: true },
    { 
      key: 'Status', 
      label: 'Status (enum)', 
      sortable: true,
      render: (val: ComplaintStatus) => {
        let variant: 'default' | 'secondary' | 'destructive' | 'outline' = 'outline';
        if (val === ComplaintStatus.Resolved || val === ComplaintStatus.Closed) {
          variant = 'default';
        } else if (val === ComplaintStatus.InProgress) {
          variant = 'secondary';
        } else if (val === ComplaintStatus.Open) {
          variant = 'destructive';
        }
        return <Badge variant={variant}>{val}</Badge>;
      }
    },
    { key: 'DateReceived', label: 'Date Received', sortable: true },
  ];

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const newComplaint: Complaint = {
      ComplaintID: editingComplaint?.ComplaintID || complaints.length + 1,
      CustomerName: formData.get('CustomerName') as string,
      Description: formData.get('Description') as string,
      ReceivedByStaffID: parseInt(formData.get('ReceivedByStaffID') as string),
      Status: formData.get('Status') as ComplaintStatus,
      DateReceived: formData.get('DateReceived') as string,
    };

    if (editingComplaint) {
      setComplaints(complaints.map(c => c.ComplaintID === editingComplaint.ComplaintID ? newComplaint : c));
    } else {
      setComplaints([...complaints, newComplaint]);
    }
    setIsDialogOpen(false);
    setEditingComplaint(null);
  };

  const openComplaints = complaints.filter(c => c.Status === ComplaintStatus.Open);
  const inProgressComplaints = complaints.filter(c => c.Status === ComplaintStatus.InProgress);

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1>Complaint Management</h1>
        <p className="text-gray-600">Track and resolve customer complaints</p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle>Open</CardTitle>
            <CardDescription>New complaints</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-2xl">{openComplaints.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle>In Progress</CardTitle>
            <CardDescription>Being addressed</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-2xl">{inProgressComplaints.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle>Total</CardTitle>
            <CardDescription>All complaints</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-2xl">{complaints.length}</div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Complaints</CardTitle>
          <CardDescription>Manage customer complaints and track resolution status</CardDescription>
        </CardHeader>
        <CardContent>
          <DataTable
            data={complaints}
            columns={columns}
            onAdd={() => {
              setEditingComplaint(null);
              setIsDialogOpen(true);
            }}
            onEdit={(row) => {
              setEditingComplaint(row);
              setIsDialogOpen(true);
            }}
            onDelete={(row) => setComplaints(complaints.filter(c => c.ComplaintID !== row.ComplaintID))}
            searchPlaceholder="Search complaints..."
          />
        </CardContent>
      </Card>

      {/* Complaint Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editingComplaint ? 'Edit Complaint' : 'Add New Complaint'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit}>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="CustomerName">Customer Name * (varchar)</Label>
                <Input id="CustomerName" name="CustomerName" defaultValue={editingComplaint?.CustomerName} required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="Description">Description * (text)</Label>
                <Textarea id="Description" name="Description" defaultValue={editingComplaint?.Description} rows={4} required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="ReceivedByStaffID">Received By Staff ID * (FK - int)</Label>
                <Input id="ReceivedByStaffID" name="ReceivedByStaffID" type="number" defaultValue={editingComplaint?.ReceivedByStaffID} required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="Status">Status * (enum)</Label>
                <Select name="Status" defaultValue={editingComplaint?.Status || ComplaintStatus.Open} required>
                  <SelectTrigger>
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.values(ComplaintStatus).map(status => (
                      <SelectItem key={status} value={status}>{status}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="DateReceived">Date Received * (date)</Label>
                <Input 
                  id="DateReceived" 
                  name="DateReceived" 
                  type="date" 
                  defaultValue={editingComplaint?.DateReceived || new Date().toISOString().split('T')[0]} 
                  required 
                />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>Cancel</Button>
              <Button type="submit">Save</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
