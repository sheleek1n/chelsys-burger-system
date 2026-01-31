import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from '../components/ui/dialog';
import { UserCircle, Shield } from 'lucide-react';

// --- MANUAL TYPE DEFINITION (Replaces the broken import) ---
type User = {
  id: number;
  name: string;
  username: string;
  role: 'admin' | 'staff';
};

type LoginProps = {
  onLogin: (user: User) => void;
};

export function Login({ onLogin }: LoginProps) {
  const [adminDialogOpen, setAdminDialogOpen] = useState(false);
  const [adminPassword, setAdminPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const tryLogin = async (username: string, password: string): Promise<User | null> => {
    return window.electronAPI.loginUser(username, password);
  };

  const handleStaffClick = async () => {
    setError('');
    setLoading(true);
    try {
      // Staff login uses the fixed credential 'staff' / '123' (or whatever you set in DB)
      const user = await tryLogin('staff', '123');
      if (user) {
        onLogin(user);
      } else {
        setError('Staff login failed. Check database seeding.');
      }
    } catch {
      setError('Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleAdminCardClick = () => {
    setError('');
    setAdminPassword('');
    setAdminDialogOpen(true);
  };

  const handleAdminSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await tryLogin('admin', adminPassword);
      if (user) {
        setAdminDialogOpen(false);
        setAdminPassword('');
        onLogin(user);
      } else {
        setError('Incorrect password.');
      }
    } catch {
      setError('Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="w-full max-w-2xl space-y-6">
        <div className="text-center space-y-1">
          <h1 className="text-2xl font-semibold text-foreground">Chelsy's Burger</h1>
          <p className="text-muted-foreground">Choose your access level</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <Card
            className="cursor-pointer transition-all hover:shadow-md hover:border-primary/50 active:scale-[0.98]"
            onClick={loading ? undefined : handleStaffClick}
          >
            <CardHeader>
              <div className="flex justify-center mb-2">
                <UserCircle className="h-14 w-14 text-muted-foreground" />
              </div>
              <CardTitle className="text-center">Staff Access</CardTitle>
            </CardHeader>
            <CardContent className="text-center">
              <p className="text-sm text-muted-foreground">
                Quick access for service staff. No password required.
              </p>
            </CardContent>
          </Card>

          <Card
            className="cursor-pointer transition-all hover:shadow-md hover:border-primary/50 active:scale-[0.98]"
            onClick={loading ? undefined : handleAdminCardClick}
          >
            <CardHeader>
              <div className="flex justify-center mb-2">
                <Shield className="h-14 w-14 text-muted-foreground" />
              </div>
              <CardTitle className="text-center">Admin Access</CardTitle>
            </CardHeader>
            <CardContent className="text-center">
              <p className="text-sm text-muted-foreground">
                Full access. Password required.
              </p>
            </CardContent>
          </Card>
        </div>

        {error && (
          <p className="text-sm text-destructive text-center">{error}</p>
        )}
        {loading && (
          <p className="text-sm text-muted-foreground text-center">Signing in...</p>
        )}
      </div>

      <Dialog open={adminDialogOpen} onOpenChange={setAdminDialogOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Admin Access</DialogTitle>
            <DialogDescription>Enter the admin password to continue.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleAdminSubmit}>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="admin-password">Password</Label>
                <Input
                  id="admin-password"
                  type="password"
                  placeholder="Enter password"
                  value={adminPassword}
                  onChange={(e) => setAdminPassword(e.target.value)}
                  autoFocus
                  required
                />
              </div>
              {error && (
                <p className="text-sm text-destructive">{error}</p>
              )}
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setAdminDialogOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={loading}>
                {loading ? 'Signing in...' : 'Login'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}