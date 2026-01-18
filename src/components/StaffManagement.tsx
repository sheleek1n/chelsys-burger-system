import { useState } from 'react';
import { DataTable } from './DataTable';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from './ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Staff, StaffTraining, Schedule, StaffRole, StaffStatus, ShiftType } from '../types/schema';

const mockStaffData: Staff[] = [
  { StaffID: 1, FullName: 'John Smith', Role: StaffRole.Manager, Email: 'john@restaurant.com', PhoneNumber: '555-0101', Username: 'jsmith', Password: '***', HireDate: '2023-01-15', Status: StaffStatus.Active },
  { StaffID: 2, FullName: 'Sarah Johnson', Role: StaffRole.Cashier, Email: 'sarah@restaurant.com', PhoneNumber: '555-0102', Username: 'sjohnson', Password: '***', HireDate: '2023-03-20', Status: StaffStatus.Active },
  { StaffID: 3, FullName: 'Mike Chen', Role: StaffRole.KitchenStaff, Email: 'mike@restaurant.com', PhoneNumber: '555-0103', Username: 'mchen', Password: '***', HireDate: '2023-05-10', Status: StaffStatus.OnLeave },
];

const mockTrainingData: StaffTraining[] = [
  { TrainingID: 1, StaffID: 1, TrainingTitle: 'Leadership Skills', TrainerName: 'Alice Brown', TrainingDate: '2025-10-15', Remarks: 'Excellent performance' },
  { TrainingID: 2, StaffID: 2, TrainingTitle: 'POS System Training', TrainerName: 'Bob Wilson', TrainingDate: '2025-10-20', Remarks: 'Needs more practice' },
];

const mockScheduleData: Schedule[] = [
  { ScheduleID: 1, StaffID: 1, ShiftDate: '2025-11-10', StartTime: '09:00', EndTime: '17:00', ShiftType: ShiftType.Morning },
  { ScheduleID: 2, StaffID: 2, ShiftDate: '2025-11-10', StartTime: '14:00', EndTime: '22:00', ShiftType: ShiftType.Afternoon },
  { ScheduleID: 3, StaffID: 3, ShiftDate: '2025-11-10', StartTime: '17:00', EndTime: '01:00', ShiftType: ShiftType.Evening },
];

export function StaffManagement() {
  const [staff, setStaff] = useState<Staff[]>(mockStaffData);
  const [trainings, setTrainings] = useState<StaffTraining[]>(mockTrainingData);
  const [schedules, setSchedules] = useState<Schedule[]>(mockScheduleData);
  const [isStaffDialogOpen, setIsStaffDialogOpen] = useState(false);
  const [isTrainingDialogOpen, setIsTrainingDialogOpen] = useState(false);
  const [isScheduleDialogOpen, setIsScheduleDialogOpen] = useState(false);
  const [editingStaff, setEditingStaff] = useState<Staff | null>(null);
  const [editingTraining, setEditingTraining] = useState<StaffTraining | null>(null);
  const [editingSchedule, setEditingSchedule] = useState<Schedule | null>(null);

  const staffColumns = [
    { key: 'StaffID', label: 'Staff ID (PK)', sortable: true },
    { key: 'FullName', label: 'Full Name', sortable: true },
    { 
      key: 'Role', 
      label: 'Role (enum)', 
      sortable: true,
      render: (val: StaffRole) => <Badge>{val}</Badge>
    },
    { key: 'Email', label: 'Email', sortable: true },
    { key: 'PhoneNumber', label: 'Phone Number' },
    { key: 'HireDate', label: 'Hire Date', sortable: true },
    { 
      key: 'Status', 
      label: 'Status (enum)', 
      render: (val: StaffStatus) => (
        <Badge variant={val === StaffStatus.Active ? 'default' : val === StaffStatus.OnLeave ? 'secondary' : 'outline'}>
          {val}
        </Badge>
      )
    },
  ];

  const trainingColumns = [
    { key: 'TrainingID', label: 'Training ID (PK)', sortable: true },
    { 
      key: 'StaffID', 
      label: 'Staff (FK)', 
      render: (val: number) => {
        const staffMember = staff.find(s => s.StaffID === val);
        return staffMember?.FullName || `Staff #${val}`;
      }
    },
    { key: 'TrainingTitle', label: 'Training Title', sortable: true },
    { key: 'TrainerName', label: 'Trainer Name' },
    { key: 'TrainingDate', label: 'Training Date', sortable: true },
    { key: 'Remarks', label: 'Remarks' },
  ];

  const scheduleColumns = [
    { key: 'ScheduleID', label: 'Schedule ID (PK)', sortable: true },
    { 
      key: 'StaffID', 
      label: 'Staff (FK)', 
      render: (val: number) => {
        const staffMember = staff.find(s => s.StaffID === val);
        return staffMember?.FullName || `Staff #${val}`;
      }
    },
    { key: 'ShiftDate', label: 'Shift Date', sortable: true },
    { key: 'StartTime', label: 'Start Time' },
    { key: 'EndTime', label: 'End Time' },
    { 
      key: 'ShiftType', 
      label: 'Shift Type (enum)', 
      render: (val: ShiftType) => <Badge variant="outline">{val}</Badge>
    },
  ];

  const handleStaffSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const newStaff: Staff = {
      StaffID: editingStaff?.StaffID || staff.length + 1,
      FullName: formData.get('FullName') as string,
      Role: formData.get('Role') as StaffRole,
      Email: formData.get('Email') as string,
      PhoneNumber: formData.get('PhoneNumber') as string,
      Username: formData.get('Username') as string,
      Password: formData.get('Password') as string,
      HireDate: formData.get('HireDate') as string,
      Status: formData.get('Status') as StaffStatus,
    };

    if (editingStaff) {
      setStaff(staff.map(s => s.StaffID === editingStaff.StaffID ? newStaff : s));
    } else {
      setStaff([...staff, newStaff]);
    }
    setIsStaffDialogOpen(false);
    setEditingStaff(null);
  };

  const handleTrainingSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const newTraining: StaffTraining = {
      TrainingID: editingTraining?.TrainingID || trainings.length + 1,
      StaffID: parseInt(formData.get('StaffID') as string),
      TrainingTitle: formData.get('TrainingTitle') as string,
      TrainerName: formData.get('TrainerName') as string,
      TrainingDate: formData.get('TrainingDate') as string,
      Remarks: formData.get('Remarks') as string,
    };

    if (editingTraining) {
      setTrainings(trainings.map(t => t.TrainingID === editingTraining.TrainingID ? newTraining : t));
    } else {
      setTrainings([...trainings, newTraining]);
    }
    setIsTrainingDialogOpen(false);
    setEditingTraining(null);
  };

  const handleScheduleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const newSchedule: Schedule = {
      ScheduleID: editingSchedule?.ScheduleID || schedules.length + 1,
      StaffID: parseInt(formData.get('StaffID') as string),
      ShiftDate: formData.get('ShiftDate') as string,
      StartTime: formData.get('StartTime') as string,
      EndTime: formData.get('EndTime') as string,
      ShiftType: formData.get('ShiftType') as ShiftType,
    };

    if (editingSchedule) {
      setSchedules(schedules.map(s => s.ScheduleID === editingSchedule.ScheduleID ? newSchedule : s));
    } else {
      setSchedules([...schedules, newSchedule]);
    }
    setIsScheduleDialogOpen(false);
    setEditingSchedule(null);
  };

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1>Staff Management</h1>
        <p className="text-gray-600">Manage staff members, training records, and shift schedules</p>
      </div>

      <Tabs defaultValue="staff" className="space-y-4">
        <TabsList>
          <TabsTrigger value="staff">Staff</TabsTrigger>
          <TabsTrigger value="training">Training</TabsTrigger>
          <TabsTrigger value="schedule">Schedule</TabsTrigger>
        </TabsList>

        <TabsContent value="staff">
          <Card>
            <CardHeader>
              <CardTitle>Staff Members</CardTitle>
              <CardDescription>Manage employee information and roles</CardDescription>
            </CardHeader>
            <CardContent>
              <DataTable
                data={staff}
                columns={staffColumns}
                onAdd={() => {
                  setEditingStaff(null);
                  setIsStaffDialogOpen(true);
                }}
                onEdit={(row) => {
                  setEditingStaff(row);
                  setIsStaffDialogOpen(true);
                }}
                onDelete={(row) => setStaff(staff.filter(s => s.StaffID !== row.StaffID))}
                searchPlaceholder="Search staff..."
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="training">
          <Card>
            <CardHeader>
              <CardTitle>Staff Training</CardTitle>
              <CardDescription>Track employee training and development programs</CardDescription>
            </CardHeader>
            <CardContent>
              <DataTable
                data={trainings}
                columns={trainingColumns}
                onAdd={() => {
                  setEditingTraining(null);
                  setIsTrainingDialogOpen(true);
                }}
                onEdit={(row) => {
                  setEditingTraining(row);
                  setIsTrainingDialogOpen(true);
                }}
                onDelete={(row) => setTrainings(trainings.filter(t => t.TrainingID !== row.TrainingID))}
                searchPlaceholder="Search trainings..."
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="schedule">
          <Card>
            <CardHeader>
              <CardTitle>Shift Schedule</CardTitle>
              <CardDescription>Manage employee work schedules and shifts</CardDescription>
            </CardHeader>
            <CardContent>
              <DataTable
                data={schedules}
                columns={scheduleColumns}
                onAdd={() => {
                  setEditingSchedule(null);
                  setIsScheduleDialogOpen(true);
                }}
                onEdit={(row) => {
                  setEditingSchedule(row);
                  setIsScheduleDialogOpen(true);
                }}
                onDelete={(row) => setSchedules(schedules.filter(s => s.ScheduleID !== row.ScheduleID))}
                searchPlaceholder="Search schedules..."
              />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Staff Dialog */}
      <Dialog open={isStaffDialogOpen} onOpenChange={setIsStaffDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingStaff ? 'Edit Staff Member' : 'Add New Staff Member'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleStaffSubmit}>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="FullName">Full Name * (varchar)</Label>
                <Input id="FullName" name="FullName" defaultValue={editingStaff?.FullName} required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="Role">Role * (enum)</Label>
                <Select name="Role" defaultValue={editingStaff?.Role} required>
                  <SelectTrigger>
                    <SelectValue placeholder="Select role" />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.values(StaffRole).map(role => (
                      <SelectItem key={role} value={role}>{role}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="Email">Email * (varchar)</Label>
                <Input id="Email" name="Email" type="email" defaultValue={editingStaff?.Email} required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="PhoneNumber">Phone Number * (varchar)</Label>
                <Input id="PhoneNumber" name="PhoneNumber" defaultValue={editingStaff?.PhoneNumber} required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="Username">Username * (varchar)</Label>
                <Input id="Username" name="Username" defaultValue={editingStaff?.Username} required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="Password">Password * (varchar)</Label>
                <Input id="Password" name="Password" type="password" defaultValue={editingStaff?.Password} required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="HireDate">Hire Date * (date)</Label>
                <Input id="HireDate" name="HireDate" type="date" defaultValue={editingStaff?.HireDate} required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="Status">Status * (enum)</Label>
                <Select name="Status" defaultValue={editingStaff?.Status} required>
                  <SelectTrigger>
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.values(StaffStatus).map(status => (
                      <SelectItem key={status} value={status}>{status}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsStaffDialogOpen(false)}>Cancel</Button>
              <Button type="submit">Save</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Training Dialog */}
      <Dialog open={isTrainingDialogOpen} onOpenChange={setIsTrainingDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editingTraining ? 'Edit Training' : 'Add New Training'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleTrainingSubmit}>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="StaffID">Staff Member * (FK)</Label>
                <Select name="StaffID" defaultValue={editingTraining?.StaffID.toString()} required>
                  <SelectTrigger>
                    <SelectValue placeholder="Select staff" />
                  </SelectTrigger>
                  <SelectContent>
                    {staff.map(s => (
                      <SelectItem key={s.StaffID} value={s.StaffID.toString()}>
                        {s.FullName} - {s.Role}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="TrainingTitle">Training Title * (varchar)</Label>
                <Input id="TrainingTitle" name="TrainingTitle" defaultValue={editingTraining?.TrainingTitle} required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="TrainerName">Trainer Name * (varchar)</Label>
                <Input id="TrainerName" name="TrainerName" defaultValue={editingTraining?.TrainerName} required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="TrainingDate">Training Date * (date)</Label>
                <Input id="TrainingDate" name="TrainingDate" type="date" defaultValue={editingTraining?.TrainingDate} required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="Remarks">Remarks (text)</Label>
                <Textarea id="Remarks" name="Remarks" defaultValue={editingTraining?.Remarks} rows={3} />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsTrainingDialogOpen(false)}>Cancel</Button>
              <Button type="submit">Save</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Schedule Dialog */}
      <Dialog open={isScheduleDialogOpen} onOpenChange={setIsScheduleDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editingSchedule ? 'Edit Schedule' : 'Add New Schedule'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleScheduleSubmit}>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="StaffID">Staff Member * (FK)</Label>
                <Select name="StaffID" defaultValue={editingSchedule?.StaffID.toString()} required>
                  <SelectTrigger>
                    <SelectValue placeholder="Select staff" />
                  </SelectTrigger>
                  <SelectContent>
                    {staff.filter(s => s.Status === StaffStatus.Active).map(s => (
                      <SelectItem key={s.StaffID} value={s.StaffID.toString()}>
                        {s.FullName} - {s.Role}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="ShiftDate">Shift Date * (date)</Label>
                <Input id="ShiftDate" name="ShiftDate" type="date" defaultValue={editingSchedule?.ShiftDate} required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="StartTime">Start Time * (time)</Label>
                <Input id="StartTime" name="StartTime" type="time" defaultValue={editingSchedule?.StartTime} required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="EndTime">End Time * (time)</Label>
                <Input id="EndTime" name="EndTime" type="time" defaultValue={editingSchedule?.EndTime} required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="ShiftType">Shift Type * (enum)</Label>
                <Select name="ShiftType" defaultValue={editingSchedule?.ShiftType} required>
                  <SelectTrigger>
                    <SelectValue placeholder="Select shift type" />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.values(ShiftType).map(type => (
                      <SelectItem key={type} value={type}>{type}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsScheduleDialogOpen(false)}>Cancel</Button>
              <Button type="submit">Save</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
