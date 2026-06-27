import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Users, DollarSign, ArrowDownToLine, ArrowUpFromLine, Clock, TrendingUp } from 'lucide-react';
import { motion } from 'framer-motion';
import { User, Deposit, Withdrawal, CopyTrade } from "@/api/entities";

export default function AdminDashboard() {
  const { data: users = [] } = useQuery({ queryKey: ['admin-users'], queryFn: () => User.list() });
  const { data: deposits = [] } = useQuery({ queryKey: ['admin-deposits'], queryFn: () => Deposit.list('-created_date', 50) });
  const { data: withdrawals = [] } = useQuery({ queryKey: ['admin-withdrawals'], queryFn: () => Withdrawal.list('-created_date', 50) });
  const { data: trades = [] } = useQuery({ queryKey: ['admin-trades'], queryFn: () => CopyTrade.list('-created_date', 50) });

  const pendingDeposits = deposits.filter(d => d.status === 'pending');
  const pendingWithdrawals = withdrawals.filter(w => w.status === 'pending');
  const totalDeposited = deposits.filter(d => d.status === 'confirmed').reduce((s, d) => s + (d.amount || 0), 0);
  const totalWithdrawn = withdrawals.filter(w => w.status === 'approved').reduce((s, w) => s + (w.amount || 0), 0);

  const stats = [
    { icon: Users, label: 'total users', value: users.length, color: 'text-blue-400' },
    { icon: DollarSign, label: 'total deposits', value: `$${totalDeposited.toLocaleString()}`, color: 'text-green-400' },
    { icon: ArrowUpFromLine, label: 'total withdrawals', value: `$${totalWithdrawn.toLocaleString()}`, color: 'text-red-400' },
    { icon: TrendingUp, label: 'active trades', value: trades.filter(t => t.status === 'active').length, color: 'text-primary' },
    { icon: Clock, label: 'pending deposits', value: pendingDeposits.length, color: 'text-yellow-400' },
    { icon: Clock, label: 'pending withdrawals', value: pendingWithdrawals.length, color: 'text-orange-400' },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-display font-bold text-white">admin dashboard</h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {stats.map((stat, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
            <Card className="bg-white/[0.03] border-white/[0.06]">
              <CardContent className="p-5">
                <stat.icon className={`w-5 h-5 ${stat.color} mb-3`} />
                <p className={`text-2xl font-display font-bold ${stat.color}`}>{stat.value}</p>
                <p className="text-xs text-white/40 mt-1">{stat.label}</p>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="bg-white/[0.03] border-white/[0.06]">
          <CardHeader><CardTitle className="text-lg font-display text-white">recent deposits</CardTitle></CardHeader>
          <CardContent>
            {deposits.slice(0, 5).map(d => (
              <div key={d.id} className="flex items-center justify-between py-2 border-b border-white/[0.04] last:border-0">
                <div>
                  <p className="text-sm text-white">{d.user_email}</p>
                  <p className="text-xs text-white/40">${d.amount} · {d.cryptocurrency?.replace(/_/g, ' ')}</p>
                </div>
                <Badge className={d.status === 'pending' ? 'bg-yellow-500/10 text-yellow-400' : d.status === 'confirmed' ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'}>{d.status}</Badge>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="bg-white/[0.03] border-white/[0.06]">
          <CardHeader><CardTitle className="text-lg font-display text-white">recent withdrawals</CardTitle></CardHeader>
          <CardContent>
            {withdrawals.slice(0, 5).map(w => (
              <div key={w.id} className="flex items-center justify-between py-2 border-b border-white/[0.04] last:border-0">
                <div>
                  <p className="text-sm text-white">{w.user_email}</p>
                  <p className="text-xs text-white/40">${w.amount} · {w.cryptocurrency?.replace(/_/g, ' ')}</p>
                </div>
                <Badge className={w.status === 'pending' ? 'bg-yellow-500/10 text-yellow-400' : w.status === 'approved' ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'}>{w.status}</Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}