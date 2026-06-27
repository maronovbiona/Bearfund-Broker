import React, { useState } from 'react';
import { useAuth } from '@/lib/AuthContext';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BarChart3, TrendingUp, TrendingDown, Clock, DollarSign } from 'lucide-react';
import { CopyTrade } from "@/api/entities";

export default function Terminal() {
  const { user } = useAuth();

  const { data: trades = [] } = useQuery({
    queryKey: ['my-copytrades', user?.id],
    queryFn: () => CopyTrade.filter({ user_id: user?.id }, '-created_date'),
    enabled: !!user?.id,
  });

  const openTrades = trades.filter(t => t.status === 'active');
  const closedTrades = trades.filter(t => t.status === 'closed');
  const pendingTrades = trades.filter(t => t.status === 'pending');
  const totalPnL = trades.reduce((sum, t) => sum + (t.current_profit || 0), 0);
  const totalInvested = openTrades.reduce((sum, t) => sum + (t.investment_amount || 0), 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-display font-bold text-white flex items-center gap-2">
          <BarChart3 className="w-6 h-6 text-primary" /> trading terminal
        </h1>
        <p className="text-sm text-white/40 mt-1">monitor your copy trades and positions</p>
      </div>

      {/* Stats Bar */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-white/[0.03] border-white/[0.06]">
          <CardContent className="p-4">
            <p className="text-xs text-white/40">total invested</p>
            <p className="text-xl font-display font-bold text-white">${totalInvested.toFixed(2)}</p>
          </CardContent>
        </Card>
        <Card className="bg-white/[0.03] border-white/[0.06]">
          <CardContent className="p-4">
            <p className="text-xs text-white/40">total P&L</p>
            <p className={`text-xl font-display font-bold ${totalPnL >= 0 ? 'text-green-400' : 'text-red-400'}`}>
              {totalPnL >= 0 ? '+' : ''}${totalPnL.toFixed(2)}
            </p>
          </CardContent>
        </Card>
        <Card className="bg-white/[0.03] border-white/[0.06]">
          <CardContent className="p-4">
            <p className="text-xs text-white/40">open positions</p>
            <p className="text-xl font-display font-bold text-blue-400">{openTrades.length}</p>
          </CardContent>
        </Card>
        <Card className="bg-white/[0.03] border-white/[0.06]">
          <CardContent className="p-4">
            <p className="text-xs text-white/40">pending</p>
            <p className="text-xl font-display font-bold text-yellow-400">{pendingTrades.length}</p>
          </CardContent>
        </Card>
      </div>

      {/* Trades Tabs */}
      <Card className="bg-white/[0.03] border-white/[0.06]">
        <Tabs defaultValue="open">
          <CardHeader className="pb-0">
            <TabsList className="bg-white/[0.04]">
              <TabsTrigger value="open" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground text-white/60 text-xs">
                open ({openTrades.length})
              </TabsTrigger>
              <TabsTrigger value="pending" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground text-white/60 text-xs">
                pending ({pendingTrades.length})
              </TabsTrigger>
              <TabsTrigger value="closed" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground text-white/60 text-xs">
                closed ({closedTrades.length})
              </TabsTrigger>
            </TabsList>
          </CardHeader>

          <CardContent className="pt-4">
            <TabsContent value="open">
              <TradeList trades={openTrades} emptyText="no open positions" />
            </TabsContent>
            <TabsContent value="pending">
              <TradeList trades={pendingTrades} emptyText="no pending trades" />
            </TabsContent>
            <TabsContent value="closed">
              <TradeList trades={closedTrades} emptyText="no closed trades" />
            </TabsContent>
          </CardContent>
        </Tabs>
      </Card>
    </div>
  );
}

function TradeList({ trades, emptyText }) {
  if (trades.length === 0) {
    return <p className="text-sm text-white/40 text-center py-8">{emptyText}</p>;
  }

  return (
    <div className="space-y-2">
      {trades.map(trade => (
        <div key={trade.id} className="flex items-center justify-between p-4 rounded-xl bg-white/[0.02] border border-white/[0.04]">
          <div className="flex items-center gap-3">
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
              (trade.current_profit || 0) >= 0 ? 'bg-green-500/10' : 'bg-red-500/10'
            }`}>
              {(trade.current_profit || 0) >= 0 ? <TrendingUp className="w-4 h-4 text-green-400" /> : <TrendingDown className="w-4 h-4 text-red-400" />}
            </div>
            <div>
              <p className="text-sm font-medium text-white">{trade.trader_name}</p>
              <p className="text-xs text-white/40">
                ${trade.investment_amount} · {trade.leverage} · {trade.asset || 'multi-asset'}
              </p>
            </div>
          </div>
          <div className="text-right">
            <p className={`text-sm font-semibold ${(trade.current_profit || 0) >= 0 ? 'text-green-400' : 'text-red-400'}`}>
              {(trade.current_profit || 0) >= 0 ? '+' : ''}${(trade.current_profit || 0).toFixed(2)}
            </p>
            <Badge className={`text-[10px] ${
              trade.status === 'active' ? 'bg-green-500/10 text-green-400' :
              trade.status === 'pending' ? 'bg-yellow-500/10 text-yellow-400' :
              'bg-white/5 text-white/40'
            }`}>{trade.status}</Badge>
          </div>
        </div>
      ))}
    </div>
  );
}