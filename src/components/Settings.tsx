import { useState } from 'react';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from './ui/card';
import { Button } from './ui/button';
import {
    Download,
    Upload,
    Database,
    AlertTriangle,
    Settings as SettingsIcon,
} from 'lucide-react';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from './ui/dialog';
import { toast } from 'sonner';

export function Settings() {
    const [restoreDialogOpen, setRestoreDialogOpen] = useState(false);
    const [backingUp, setBackingUp] = useState(false);

    const handleBackup = async () => {
        setBackingUp(true);
        try {
            const result = await window.electronAPI.backupDatabase();
            if (result.success) {
                toast.success(`Backup saved to:\n${result.path}`);
            } else if (result.error) {
                toast.error(`Backup failed: ${result.error}`);
            }
            // If user cancelled the dialog, do nothing
        } catch (err: any) {
            toast.error(err?.message || 'Backup failed.');
        } finally {
            setBackingUp(false);
        }
    };

    const handleRestore = async () => {
        setRestoreDialogOpen(false);
        try {
            const result = await window.electronAPI.restoreDatabase();
            if (result.success) {
                // App will relaunch — this toast may not be seen
                toast.success('Database restored! App is restarting…');
            } else if (result.error) {
                toast.error(`Restore failed: ${result.error}`);
            }
        } catch (err: any) {
            toast.error(err?.message || 'Restore failed.');
        }
    };

    return (
        <div className="p-6 space-y-6">
            <div>
                <h1 className="text-foreground flex items-center gap-2">
                    <SettingsIcon className="h-6 w-6" /> Settings
                </h1>
                <p className="text-muted-foreground">
                    Admin tools and data management
                </p>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Database className="h-5 w-5" /> Data Management
                    </CardTitle>
                    <CardDescription>
                        Backup your database or restore from a previous backup
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Backup Card */}
                        <div className="flex flex-col items-center text-center gap-4 p-6 border-2 border-green-500/30 rounded-xl bg-green-50 dark:bg-green-950/20">
                            <div className="h-16 w-16 rounded-full bg-green-100 dark:bg-green-900/40 flex items-center justify-center">
                                <Download className="h-8 w-8 text-green-600 dark:text-green-400" />
                            </div>
                            <div>
                                <h3 className="text-lg font-semibold">Backup Database</h3>
                                <p className="text-sm text-muted-foreground mt-1">
                                    Save a copy of the entire database to a file.
                                    Use this regularly to protect your data.
                                </p>
                            </div>
                            <Button
                                onClick={handleBackup}
                                disabled={backingUp}
                                size="lg"
                                style={{ backgroundColor: '#16a34a', color: '#fff' }}
                                className="w-full text-base font-semibold py-6 shadow-md hover:opacity-90"
                            >
                                <Download className="h-5 w-5 mr-2" />
                                {backingUp ? 'Saving…' : 'Backup Now'}
                            </Button>
                        </div>

                        {/* Restore Card */}
                        <div className="flex flex-col items-center text-center gap-4 p-6 border-2 border-destructive/30 rounded-xl bg-red-50 dark:bg-red-950/20">
                            <div className="h-16 w-16 rounded-full bg-red-100 dark:bg-red-900/40 flex items-center justify-center">
                                <Upload className="h-8 w-8 text-destructive" />
                            </div>
                            <div>
                                <h3 className="text-lg font-semibold">Restore Database</h3>
                                <p className="text-sm text-muted-foreground mt-1">
                                    Replace the current database with a previous backup.
                                    The app will restart after restoring.
                                </p>
                            </div>
                            <Button
                                size="lg"
                                onClick={() => setRestoreDialogOpen(true)}
                                style={{ backgroundColor: '#dc2626', color: '#fff' }}
                                className="w-full text-base font-semibold py-6 shadow-md hover:opacity-90"
                            >
                                <Upload className="h-5 w-5 mr-2" />
                                Restore from Backup
                            </Button>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Restore Confirmation Dialog */}
            <Dialog open={restoreDialogOpen} onOpenChange={setRestoreDialogOpen}>
                <DialogContent className="max-w-md">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2 text-destructive">
                            <AlertTriangle className="h-5 w-5" /> Restore Database
                        </DialogTitle>
                    </DialogHeader>
                    <div className="py-4 space-y-3">
                        <p className="text-sm">
                            <strong>This will overwrite all current data</strong> with the
                            data from the selected backup file.
                        </p>
                        <p className="text-sm text-muted-foreground">
                            The app will automatically restart after the restore completes.
                            Make sure you have backed up your current data first.
                        </p>
                    </div>
                    <DialogFooter>
                        <Button
                            variant="outline"
                            onClick={() => setRestoreDialogOpen(false)}
                        >
                            Cancel
                        </Button>
                        <Button variant="destructive" onClick={handleRestore}>
                            Yes, Restore
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
