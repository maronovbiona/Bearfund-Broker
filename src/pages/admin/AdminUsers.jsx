import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Search, Users, Edit, Ban, DollarSign, Plus, Minus } from 'lucide-react';
import { toast } from "sonner";
import { User } from "@/api/entities";

export default function AdminUsers() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [editUser, setEditUser] = useState(null);
  const [balanceAdjust, setBalanceAdjust] = useState('');

  const { data: users = [] } = useQuery({
    queryKey: ['admin-users'],
    queryFn: () => User.list(),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => User.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
      toast.success('user updated!');
    },
  });

  const filtered = users.filter(u => 
    !search || u.email?.toLowerCase().includes(search.toLowerCase()) || u.full_name?.toLowerCase().includes(search.toLowerCase())
  );

  const adjustBalance = (userId, currentBalance, amount) => {
    const newBalance = (currentBalance || 0) + amount;
    if (newBalance < 0) { toast.error('balance cannot be negative'); return; }
    updateMutation.mutate({ id: userId, data: { balance: newBalance } });
    setBalanceAdjust('');
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-display font-bold text-white flex items-center gap-2">
          <Users className="w-6 h-6 text-primary" /> user management
        </h1>
        <Badge className="bg-white/5 text-white/60">{users.length} users</Badge>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
        <Input value={search} onChange={(e) => setSearch(e.target.value)}
          placeholder="search by name or email..." className="pl-10 bg-white/[0.04] border-white/[0.08] text-white h-10" />
      </div>

      <div className="space-y-2">
        {filtered.map(u => (
          <Card key={u.id} className="bg-white/[0.03] border-white/[0.06]">
            <CardContent className="p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
                  <span className="text-sm font-semibold text-primary">{u.full_name?.[0]?.toUpperCase() || '?'}</span>
                </div>
                <div>
                  <p className="text-sm font-medium text-white">{u.full_name || 'unnamed'}</p>
                  <p className="text-xs text-white/40">{u.email}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-sm font-mono text-primary">${(u.balance || 0).toFixed(2)}</span>
                <Badge className={u.is_suspended ? 'bg-red-500/10 text-red-400' : 'bg-green-500/10 text-green-400'}>
                  {u.is_suspended ? 'suspended' : 'active'}
                </Badge>
                <Button variant="ghost" size="icon" onClick={() => setEditUser(u)} className="text-white/40 hover:text-white h-8 w-8">
                  <Edit className="w-4 h-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog open={!!editUser} onOpenChange={() => setEditUser(null)}>
        <DialogContent className="bg-navy border-white/10 text-white max-w-md">
          <DialogHeader>
            <DialogTitle className="font-display">{editUser?.full_name || editUser?.email}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="p-3 rounded-xl bg-white/[0.03] border border-white/[0.06]">
              <p className="text-xs text-white/40 mb-1">current balance</p>
              <p className="text-xl font-display font-bold text-primary">${(editUser?.balance || 0).toFixed(2)}</p>
            </div>
            <div>
              <Label className="text-white/60 text-sm mb-2 block">adjust balance</Label>
              <div className="flex gap-2">
                <Input type="number" value={balanceAdjust} onChange={(e) => setBalanceAdjust(e.target.value)}
                  placeholder="amount" className="bg-white/[0.04] border-white/[0.08] text-white" />
                <Button size="icon" onClick={() => adjustBalance(editUser?.id, editUser?.balance, parseFloat(balanceAdjust || 0))}
                  className="bg-green-500/20 text-green-400 hover:bg-green-500/30 h-10 w-10">
                  <Plus className="w-4 h-4" />
                </Button>
                <Button size="icon" onClick={() => adjustBalance(editUser?.id, editUser?.balance, -parseFloat(balanceAdjust || 0))}
                  className="bg-red-500/20 text-red-400 hover:bg-red-500/30 h-10 w-10">
                  <Minus className="w-4 h-4" />
                </Button>
              </div>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" className="flex-1 border-white/20 text-white hover:bg-white/5"
                onClick={() => { updateMutation.mutate({ id: editUser.id, data: { is_suspended: !editUser.is_suspended } }); setEditUser(null); }}>
                <Ban className="w-4 h-4 mr-1" /> {editUser?.is_suspended ? 'unsuspend' : 'suspend'}
              </Button>
              <Button variant="outline" className="flex-1 border-white/20 text-white hover:bg-white/5"
                onClick={() => { updateMutation.mutate({ id: editUser.id, data: { kyc_status: 'approved' } }); setEditUser(null); }}>
                approve kyc
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}