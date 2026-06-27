import React from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowDownToLine, CheckCircle2, XCircle, ExternalLink } from 'lucide-react';
import { toast } from "sonner";
import { Deposit, User, Notification } from "@/api/entities";

export default function AdminDeposits() {
  const queryClient = useQueryClient();

  const { data: deposits = [] } = useQuery({
    queryKey: ['admin-deposits'],
    queryFn: () => Deposit.list('-created_date', 100),
  });

  const { data: users = [] } = useQuery({
    queryKey: ['admin-users'],
    queryFn: () => User.list(),
  });

  const updateMutation = useMutation({
    mutationFn: async ({ depositId, status, userId, amount }) => {
      await Deposit.update(depositId, { status });
      if (status === 'confirmed') {
        const user = users.find(u => u.id === userId);
        if (user) {
          await User.update(userId, { 
            balance: (user.balance || 0) + amount,
            total_deposited: (user.total_deposited || 0) + amount
          });
        }
        await Notification.create({
          user_id: userId,
          title: 'deposit confirmed',
          message: `your deposit of $${amount} has been confirmed and added to your balance.`,
          type: 'deposit',
        });
      } else if (status === 'rejected') {
        await Notification.create({
          user_id: userId,
          title: 'deposit rejected',
          message: `your deposit of $${amount} has been rejected. please contact support for details.`,
          type: 'deposit',
        });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-deposits'] });
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
      toast.success('deposit updated!');
    },
  });

  const statusColor = { pending: 'bg-yellow-500/10 text-yellow-400', confirmed: 'bg-green-500/10 text-green-400', rejected: 'bg-red-500/10 text-red-400' };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-display font-bold text-white flex items-center gap-2">
        <ArrowDownToLine className="w-6 h-6 text-primary" /> deposit management
      </h1>

      <div className="space-y-3">
        {deposits.map(d => (
          <Card key={d.id} className="bg-white/[0.03] border-white/[0.06]">
            <CardContent className="p-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-medium text-white">{d.user_email}</p>
                    <Badge className={statusColor[d.status]}>{d.status}</Badge>
                  </div>
                  <p className="text-lg font-display font-bold text-primary">${d.amount?.toLocaleString()}</p>
                  <p className="text-xs text-white/40">{d.cryptocurrency?.replace(/_/g, ' ')} · {new Date(d.created_date).toLocaleString()}</p>
                  {d.transaction_hash && (
                    <p className="text-xs font-mono text-white/30 break-all">tx: {d.transaction_hash}</p>
                  )}
                </div>
                {d.status === 'pending' && (
                  <div className="flex gap-2 flex-shrink-0">
                    <Button size="sm" onClick={() => updateMutation.mutate({ depositId: d.id, status: 'confirmed', userId: d.user_id, amount: d.amount })}
                      disabled={updateMutation.isPending}
                      className="bg-green-500/20 text-green-400 hover:bg-green-500/30 text-xs">
                      <CheckCircle2 className="w-3.5 h-3.5 mr-1" /> confirm
                    </Button>
                    <Button size="sm" onClick={() => updateMutation.mutate({ depositId: d.id, status: 'rejected', userId: d.user_id, amount: d.amount })}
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
        {deposits.length === 0 && (
          <Card className="bg-white/[0.03] border-white/[0.06]">
            <CardContent className="p-8 text-center"><p className="text-white/40 text-sm">no deposits yet</p></CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}