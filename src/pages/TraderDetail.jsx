import React, { useState } from 'react';
import { useAuth } from '@/lib/AuthContext';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeft, TrendingUp, Shield, Users, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from "sonner";
import { Trader, CopyTrade } from "@/api/entities";

const leverageOptions = ['1:50', '1:100', '1:200', '1:300', '1:500', '1:1000'];
const riskColor = { low: 'text-green-400', medium: 'text-yellow-400', high: 'text-red-400' };

export default function TraderDetail() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const traderId = new URLSearchParams(window.location.search).get('id') || window.location.pathname.split('/').pop();
  
  const [investAmount, setInvestAmount] = useState('');
  const [leverage, setLeverage] = useState('1:100');
  const [confirmed, setConfirmed] = useState(false);

  const { data: trader } = useQuery({
    queryKey: ['trader', traderId],
    queryFn: async () => {
      const traders = await Trader.filter({ id: traderId });
      return traders[0];
    },
    enabled: !!traderId,
  });

  const copyMutation = useMutation({
    mutationFn: (data) => CopyTrade.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-copytrades'] });
      setConfirmed(true);
    },
  });

  const handleCopy = () => {
    const amt = parseFloat(investAmount);
    if (!amt || amt <= 0) return;
    if (amt > (user?.balance || 0)) {
      toast.error('insufficient balance. please deposit first.');
      return;
    }
    copyMutation.mutate({
      user_id: user.id,
      trader_id: traderId,
      trader_name: trader?.name,
      investment_amount: amt,
      leverage,
      status: 'pending',
      open_date: new Date().toISOString(),
    });
  };

  if (!trader) {
    return <div className="flex items-center justify-center h-64"><div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" /></div>;
  }

  if (confirmed) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <CheckCircle2 className="w-16 h-16 text-green-400 mb-4" />
        <h2 className="text-2xl font-display font-bold text-white mb-2">copy trade confirmed!</h2>
        <p className="text-white/40 text-sm mb-6">your trade is pending activation</p>
        <div className="flex gap-3">
          <Link to="/dashboard/terminal"><Button className="bg-primary text-primary-foreground">view terminal</Button></Link>
          <Link to="/dashboard/traders"><Button variant="outline" className="border-white/20 text-white hover:bg-white/5">back to traders</Button></Link>
        </div>
      </div>
    );
  }

  const levMultiplier = parseInt(leverage.split(':')[1]);
  const estimatedProfit = investAmount ? (parseFloat(investAmount) * (trader.monthly_return / 100) * (levMultiplier / 100)).toFixed(2) : '0.00';

  return (
    <div className="space-y-6">
      <Link to="/dashboard/traders" className="inline-flex items-center gap-2 text-sm text-white/40 hover:text-primary transition-colors">
        <ArrowLeft className="w-4 h-4" /> back to traders
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Trader Profile */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="bg-white/[0.03] border-white/[0.06]">
            <CardContent className="p-6">
              <div className="flex items-center gap-4 mb-6">
                <img src={trader.photo_url || `https://ui-avatars.com/api/?name=${trader.name}&background=C9A84C&color=fff&size=120`}
                  alt={trader.name} className="w-16 h-16 rounded-full object-cover border-2 border-primary/30" />
                <div>
                  <h1 className="text-xl font-display font-bold text-white">{trader.name?.toLowerCase()}</h1>
                  <p className="text-sm text-white/40">{trader.trading_style?.replace(/_/g, ' ')} · {trader.years_experience || 0} years experience</p>
                </div>
              </div>
              {trader.bio && <p className="text-sm text-white/50 mb-6 leading-relaxed">{trader.bio}</p>}
              
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="bg-white/[0.03] rounded-xl p-4 text-center">
                  <p className="text-2xl font-display font-bold text-green-400">{trader.win_rate}%</p>
                  <p className="text-xs text-white/40 mt-1">win rate</p>
                </div>
                <div className="bg-white/[0.03] rounded-xl p-4 text-center">
                  <p className="text-2xl font-display font-bold text-primary">+{trader.monthly_return}%</p>
                  <p className="text-xs text-white/40 mt-1">monthly return</p>
                </div>
                <div className="bg-white/[0.03] rounded-xl p-4 text-center">
                  <p className={`text-2xl font-display font-bold ${riskColor[trader.risk_level]}`}>{trader.risk_level}</p>
                  <p className="text-xs text-white/40 mt-1">risk level</p>
                </div>
                <div className="bg-white/[0.03] rounded-xl p-4 text-center">
                  <p className="text-2xl font-display font-bold text-white/70">{(trader.total_copiers || 0).toLocaleString()}</p>
                  <p className="text-xs text-white/40 mt-1">copiers</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Copy Trade Form */}
        <div>
          <Card className="bg-white/[0.03] border-white/[0.06] sticky top-6">
            <CardHeader>
              <CardTitle className="text-lg font-display text-white">copy this trader</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label className="text-white/60 text-sm mb-2 block">investment amount (USD)</Label>
                <Input type="number" value={investAmount} onChange={(e) => setInvestAmount(e.target.value)}
                  placeholder="min. $50" className="bg-white/[0.04] border-white/[0.08] text-white h-11" />
                <p className="text-xs text-white/30 mt-1">balance: ${(user?.balance || 0).toFixed(2)}</p>
              </div>

              <div>
                <Label className="text-white/60 text-sm mb-2 block">leverage</Label>
                <Select value={leverage} onValueChange={setLeverage}>
                  <SelectTrigger className="bg-white/[0.04] border-white/[0.08] text-white h-11">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-navy border-white/10">
                    {leverageOptions.map(l => (
                      <SelectItem key={l} value={l} className="text-white focus:bg-white/10 focus:text-white">{l}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {investAmount && (
                <div className="space-y-2 p-3 rounded-xl bg-white/[0.03] border border-white/[0.06]">
                  <div className="flex justify-between text-xs">
                    <span className="text-white/40">estimated monthly profit</span>
                    <span className="text-green-400 font-semibold">${estimatedProfit}</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-white/40">leverage multiplier</span>
                    <span className="text-white/70">{leverage}</span>
                  </div>
                </div>
              )}

              <div className="p-3 rounded-xl bg-red-500/5 border border-red-500/10">
                <div className="flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-red-400 mt-0.5 flex-shrink-0" />
                  <p className="text-[10px] text-red-300/60 leading-relaxed">
                    trading with leverage carries significant risk. you may lose more than your initial investment.
                  </p>
                </div>
              </div>

              <Button onClick={handleCopy} disabled={!investAmount || copyMutation.isPending}
                className="w-full bg-primary text-primary-foreground h-12 font-semibold">
                {copyMutation.isPending ? 'processing...' : 'confirm copy trade'}
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}