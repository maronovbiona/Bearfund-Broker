import React, { useState } from 'react';
import { useAuth } from '@/lib/AuthContext';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowUpFromLine, Clock, CheckCircle2, XCircle, AlertTriangle } from 'lucide-react';
import { toast } from "sonner";
import { Withdrawal } from "@/api/entities";

const cryptos = [
  { value: 'bitcoin', label: 'Bitcoin (BTC)' },
  { value: 'ethereum', label: 'Ethereum (ETH)' },
  { value: 'usdt_trc20', label: 'USDT (TRC20)' },
  { value: 'usdt_erc20', label: 'USDT (ERC20)' },
  { value: 'bnb', label: 'BNB' },
  { value: 'solana', label: 'Solana (SOL)' },
  { value: 'xrp', label: 'XRP' },
  { value: 'dogecoin', label: 'Dogecoin (DOGE)' },
  { value: 'litecoin', label: 'Litecoin (LTC)' },
  { value: 'tron', label: 'TRON (TRX)' },
  { value: 'polygon', label: 'Polygon (MATIC)' },
];

export default function WithdrawPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [crypto, setCrypto] = useState('');
  const [amount, setAmount] = useState('');
  const [walletAddress, setWalletAddress] = useState('');

  const { data: myWithdrawals = [] } = useQuery({
    queryKey: ['my-withdrawals', user?.id],
    queryFn: () => Withdrawal.filter({ user_id: user?.id }, '-created_date'),
    enabled: !!user?.id,
  });

  const withdrawMutation = useMutation({
    mutationFn: (data) => Withdrawal.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-withdrawals'] });
      toast.success('withdrawal request submitted!');
      setCrypto('');
      setAmount('');
      setWalletAddress('');
    },
  });

  const handleSubmit = () => {
    const amt = parseFloat(amount);
    if (!amt || !crypto || !walletAddress) return;
    if (amt > (user?.balance || 0)) {
      toast.error('insufficient balance');
      return;
    }
    withdrawMutation.mutate({
      user_id: user.id,
      user_email: user.email,
      amount: amt,
      cryptocurrency: crypto,
      wallet_address: walletAddress,
      status: 'pending',
    });
  };

  const statusColor = { pending: 'bg-yellow-500/10 text-yellow-400', approved: 'bg-green-500/10 text-green-400', rejected: 'bg-red-500/10 text-red-400', processing: 'bg-blue-500/10 text-blue-400' };
  const statusIcon = { pending: <Clock className="w-3.5 h-3.5" />, approved: <CheckCircle2 className="w-3.5 h-3.5" />, rejected: <XCircle className="w-3.5 h-3.5" />, processing: <Clock className="w-3.5 h-3.5" /> };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-display font-bold text-white flex items-center gap-2">
          <ArrowUpFromLine className="w-6 h-6 text-primary" /> withdraw funds
        </h1>
        <p className="text-sm text-white/40 mt-1">withdraw to your cryptocurrency wallet</p>
      </div>

      <Card className="bg-white/[0.03] border-white/[0.06]">
        <CardContent className="p-6 space-y-5">
          <div className="flex items-center gap-3 p-3 rounded-xl bg-primary/5 border border-primary/10">
            <AlertTriangle className="w-4 h-4 text-primary flex-shrink-0" />
            <p className="text-xs text-primary/80">available balance: <span className="font-semibold">${(user?.balance || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}</span></p>
          </div>

          <div>
            <Label className="text-white/60 text-sm mb-2 block">cryptocurrency</Label>
            <Select value={crypto} onValueChange={setCrypto}>
              <SelectTrigger className="bg-white/[0.04] border-white/[0.08] text-white h-12">
                <SelectValue placeholder="select cryptocurrency" />
              </SelectTrigger>
              <SelectContent className="bg-navy border-white/10">
                {cryptos.map(c => (
                  <SelectItem key={c.value} value={c.value} className="text-white focus:bg-white/10 focus:text-white">{c.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label className="text-white/60 text-sm mb-2 block">amount (USD)</Label>
            <Input type="number" value={amount} onChange={(e) => setAmount(e.target.value)}
              placeholder="e.g. 500" className="bg-white/[0.04] border-white/[0.08] text-white h-12" />
          </div>

          <div>
            <Label className="text-white/60 text-sm mb-2 block">wallet address</Label>
            <Input value={walletAddress} onChange={(e) => setWalletAddress(e.target.value)}
              placeholder="enter your wallet address" className="bg-white/[0.04] border-white/[0.08] text-white h-12" />
          </div>

          <Button onClick={handleSubmit} disabled={!amount || !crypto || !walletAddress || withdrawMutation.isPending}
            className="w-full bg-primary text-primary-foreground h-12 font-semibold">
            {withdrawMutation.isPending ? 'submitting...' : 'request withdrawal'}
          </Button>
        </CardContent>
      </Card>

      <Card className="bg-white/[0.03] border-white/[0.06]">
        <CardHeader><CardTitle className="text-lg font-display text-white">withdrawal history</CardTitle></CardHeader>
        <CardContent>
          {myWithdrawals.length === 0 ? (
            <p className="text-sm text-white/40 text-center py-6">no withdrawals yet</p>
          ) : (
            <div className="space-y-2">
              {myWithdrawals.map(w => (
                <div key={w.id} className="flex items-center justify-between p-3 rounded-xl bg-white/[0.02] border border-white/[0.04]">
                  <div>
                    <p className="text-sm font-medium text-white">${w.amount?.toLocaleString()}</p>
                    <p className="text-xs text-white/40">{w.cryptocurrency?.replace(/_/g, ' ')} · {new Date(w.created_date).toLocaleDateString()}</p>
                  </div>
                  <Badge className={`${statusColor[w.status]} text-xs flex items-center gap-1`}>
                    {statusIcon[w.status]} {w.status}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}