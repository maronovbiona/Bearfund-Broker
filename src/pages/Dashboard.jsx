import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/lib/AuthContext';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Wallet, ArrowDownToLine, ArrowUpFromLine, TrendingUp, Activity, Users, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';
import { CopyTrade, Deposit } from "@/api/entities";

export default function Dashboard() {
  const { user } = useAuth();

  const { data: copyTrades = [] } = useQuery({
    queryKey: ['my-copytrades', user?.id],
    queryFn: () => CopyTrade.filter({ user_id: user?.id }),
    enabled: !!user?.id,
  });

  const { data: deposits = [] } = useQuery({
    queryKey: ['my-deposits', user?.id],
    queryFn: () => Deposit.filter({ user_id: user?.id }),
    enabled: !!user?.id,
  });

  const balance = user?.balance || 0;
  const activeTrades = copyTrades.filter(t => t.status === 'active');
  const totalProfit = activeTrades.reduce((sum, t) => sum + (t.current_profit || 0), 0);

  const stats = [
    { icon: Wallet, label: 'account balance', value: `$${balance.toLocaleString('en-US', { minimumFractionDigits: 2 })}`, color: 'text-primary' },
    { icon: TrendingUp, label: 'total profit', value: `${totalProfit >= 0 ? '+' : ''}$${totalProfit.toFixed(2)}`, color: totalProfit >= 0 ? 'text-green-400' : 'text-red-400' },
    { icon: Activity, label: 'active trades', value: activeTrades.length, color: 'text-blue-400' },
    { icon: Users, label: 'traders copied', value: [...new Set(activeTrades.map(t => t.trader_id))].length, color: 'text-purple-400' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-display font-bold text-white">
          welcome back, {(user?.full_name || 'trader').toLowerCase()}
        </h1>
        <p className="text-sm text-white/40 mt-1">here's your portfolio overview</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}>
            <Card className="bg-white/[0.03] border-white/[0.06]">
              <CardContent className="p-5">
                <div className="flex items-center justify-between mb-3">
                  <stat.icon className={`w-5 h-5 ${stat.color}`} />
                </div>
                <p className={`text-2xl font-display font-bold ${stat.color}`}>{stat.value}</p>
                <p className="text-xs text-white/40 mt-1">{stat.label}</p>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Link to="/dashboard/deposit">
          <Card className="bg-white/[0.03] border-white/[0.06] hover:border-primary/20 transition-all cursor-pointer group">
            <CardContent className="p-5 flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-green-500/10 flex items-center justify-center">
                <ArrowDownToLine className="w-5 h-5 text-green-400" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-semibold text-white">deposit funds</p>
                <p className="text-xs text-white/40">add crypto to your account</p>
              </div>
              <ArrowRight className="w-4 h-4 text-white/20 group-hover:text-primary transition-colors" />
            </CardContent>
          </Card>
        </Link>
        <Link to="/dashboard/withdraw">
          <Card className="bg-white/[0.03] border-white/[0.06] hover:border-primary/20 transition-all cursor-pointer group">
            <CardContent className="p-5 flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center">
                <ArrowUpFromLine className="w-5 h-5 text-blue-400" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-semibold text-white">withdraw</p>
                <p className="text-xs text-white/40">withdraw to your wallet</p>
              </div>
              <ArrowRight className="w-4 h-4 text-white/20 group-hover:text-primary transition-colors" />
            </CardContent>
          </Card>
        </Link>
        <Link to="/dashboard/traders">
          <Card className="bg-white/[0.03] border-white/[0.06] hover:border-primary/20 transition-all cursor-pointer group">
            <CardContent className="p-5 flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                <Users className="w-5 h-5 text-primary" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-semibold text-white">copy traders</p>
                <p className="text-xs text-white/40">browse top performers</p>
              </div>
              <ArrowRight className="w-4 h-4 text-white/20 group-hover:text-primary transition-colors" />
            </CardContent>
          </Card>
        </Link>
      </div>

      {/* Active Trades */}
      <Card className="bg-white/[0.03] border-white/[0.06]">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg font-display text-white">active copy trades</CardTitle>
        </CardHeader>
        <CardContent>
          {activeTrades.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-white/40 text-sm mb-4">no active trades yet</p>
              <Link to="/dashboard/traders">
                <Button className="bg-primary text-primary-foreground text-sm">explore traders</Button>
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {activeTrades.slice(0, 5).map(trade => (
                <div key={trade.id} className="flex items-center justify-between p-3 rounded-xl bg-white/[0.02] border border-white/[0.04]">
                  <div>
                    <p className="text-sm font-medium text-white">{trade.trader_name}</p>
                    <p className="text-xs text-white/40">${trade.investment_amount} · {trade.leverage}</p>
                  </div>
                  <div className="text-right">
                    <p className={`text-sm font-semibold ${(trade.current_profit || 0) >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                      {(trade.current_profit || 0) >= 0 ? '+' : ''}${(trade.current_profit || 0).toFixed(2)}
                    </p>
                    <Badge className="bg-green-500/10 text-green-400 text-[10px]">active</Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}