import React from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowUpFromLine, CheckCircle2, XCircle } from 'lucide-react';
import { toast } from "sonner";
import { Withdrawal, User, Notification } from "@/api/entities";

export default function AdminWithdrawals() {
  const queryClient = useQueryClient();

  const { data: withdrawals = [] } = useQuery({
    queryKey: ['admin-withdrawals'],
    queryFn: () => Withdrawal.list('-created_date', 100),
  });

  const { data: users = [] } = useQuery({
    queryKey: ['admin-users'],
    queryFn: () => User.list(),
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, status, userId, amount }) => {
      await Withdrawal.update(id, { status });
      if (status === 'approved') {
        const user = users.find(u => u.id === userId);
        if (user) {
          await User.update(userId, {
            balance: Math.max(0, (user.balance || 0) - amount),
            total_withdrawn: (user.total_withdrawn || 0) + amount
          });
        }
        await Notification.create({
          user_id: userId,
          title: 'withdrawal approved',
          message: `your withdrawal of $${amount} has been approved and is being processed.`,
          type: 'withdrawal',
        });
      } else if (status === 'rejected') {
        await Notification.create({
          user_id: userId,
          title: 'withdrawal rejected',
          message: `your withdrawal of $${amount} has been rejected. contact support for details.`,
          type: 'withdrawal',
        });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-withdrawals'] });
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
      toast.success('withdrawal updated!');
    },
  });

  const statusColor = { pending: 'bg-yellow-500/10 text-yellow-400', approved: 'bg-green-500/10 text-green-400', rejected: 'bg-red-500/10 text-red-400', processing: 'bg-blue-500/10 text-blue-400' };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-display font-bold text-white flex items-center gap-2">
        <ArrowUpFromLine className="w-6 h-6 text-primary" /> withdrawal management
      </h1>

      <div className="space-y-3">
        {withdrawals.map(w => (
          <Card key={w.id} className="bg-white/[0.03] border-white/[0.06]">
            <CardContent className="p-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-medium text-white">{w.user_email}</p>
                    <Badge className={statusColor[w.status]}>{w.status}</Badge>
                  </div>
                  <p className="text-lg font-display font-bold text-primary">${w.amount?.toLocaleString()}</p>
                  <p className="text-xs text-white/40">{w.cryptocurrency?.replace(/_/g, ' ')} · {new Date(w.created_date).toLocaleString()}</p>
                  <p className="text-xs font-mono text-white/30 break-all">wallet: {w.wallet_address}</p>
                </div>
                {w.status === 'pending' && (
                  <div className="flex gap-2 flex-shrink-0">
                    <Button size="sm" onClick={() => updateMutation.mutate({ id: w.id, status: 'approved', userId: w.user_id, amount: w.amount })}
                      disabled={updateMutation.isPending}
                      className="bg-green-500/20 text-green-400 hover:bg-green-500/30 text-xs">
                      <CheckCircle2 className="w-3.5 h-3.5 mr-1" /> approve
                    </Button>
                    <Button size="sm" onClick={() => updateMutation.mutate({ id: w.id, status: 'rejected', userId: w.user_id, amount: w.amount })}
                      disabled={updateMutation.isPending}
                      className="bg-red-500/20 text-red-400 hover:bg-red-500/30 text-xs">
                      <XCircle className="w-3.5 h-3.5 mr-1" /> reject
                    </Button>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
        {withdrawals.length === 0 && (
          <Card className="bg-white/[0.03] border-white/[0.06]">
            <CardContent className="p-8 text-center"><p className="text-white/40 text-sm">no withdrawals yet</p></CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}