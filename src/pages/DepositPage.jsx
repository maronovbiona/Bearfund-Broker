import React, { useState } from 'react';
import { useAuth } from '@/lib/AuthContext';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowDownToLine, Copy, Check, Clock, CheckCircle2, XCircle } from 'lucide-react';
import { toast } from "sonner";
import { WalletAddress, Deposit } from "@/api/entities";

const cryptos = [
  { value: 'bitcoin', label: 'Bitcoin (BTC)', icon: '₿' },
  { value: 'ethereum', label: 'Ethereum (ETH)', icon: 'Ξ' },
  { value: 'usdt_trc20', label: 'USDT (TRC20)', icon: '₮' },
  { value: 'usdt_erc20', label: 'USDT (ERC20)', icon: '₮' },
  { value: 'bnb', label: 'BNB', icon: 'B' },
  { value: 'solana', label: 'Solana (SOL)', icon: 'S' },
  { value: 'xrp', label: 'XRP', icon: 'X' },
  { value: 'dogecoin', label: 'Dogecoin (DOGE)', icon: 'Ð' },
  { value: 'litecoin', label: 'Litecoin (LTC)', icon: 'Ł' },
  { value: 'tron', label: 'TRON (TRX)', icon: 'T' },
  { value: 'polygon', label: 'Polygon (MATIC)', icon: 'P' },
];

export default function DepositPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [selectedCrypto, setSelectedCrypto] = useState('');
  const [amount, setAmount] = useState('');
  const [txHash, setTxHash] = useState('');
  const [copied, setCopied] = useState(false);
  const [step, setStep] = useState(1);

  const { data: wallets = [] } = useQuery({
    queryKey: ['wallets'],
    queryFn: () => WalletAddress.list(),
  });

  const { data: myDeposits = [] } = useQuery({
    queryKey: ['my-deposits', user?.id],
    queryFn: () => Deposit.filter({ user_id: user?.id }, '-created_date'),
    enabled: !!user?.id,
  });

  const wallet = wallets.find(w => w.cryptocurrency === selectedCrypto && w.is_active);

  const depositMutation = useMutation({
    mutationFn: (data) => Deposit.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-deposits'] });
      toast.success('deposit submitted! awaiting admin confirmation.');
      setStep(1);
      setSelectedCrypto('');
      setAmount('');
      setTxHash('');
    },
  });

  const handleCopyAddress = () => {
    if (wallet?.address) {
      navigator.clipboard.writeText(wallet.address);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleSubmit = () => {
    if (!amount || !txHash || !selectedCrypto) return;
    depositMutation.mutate({
      user_id: user.id,
      user_email: user.email,
      cryptocurrency: selectedCrypto,
      amount: parseFloat(amount),
      transaction_hash: txHash,
      wallet_address_used: wallet?.address || '',
      status: 'pending',
    });
  };

  const statusIcon = { pending: <Clock className="w-3.5 h-3.5" />, confirmed: <CheckCircle2 className="w-3.5 h-3.5" />, rejected: <XCircle className="w-3.5 h-3.5" /> };
  const statusColor = { pending: 'bg-yellow-500/10 text-yellow-400', confirmed: 'bg-green-500/10 text-green-400', rejected: 'bg-red-500/10 text-red-400' };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-display font-bold text-white flex items-center gap-2">
          <ArrowDownToLine className="w-6 h-6 text-primary" /> deposit funds
        </h1>
        <p className="text-sm text-white/40 mt-1">add cryptocurrency to your account</p>
      </div>

      <Card className="bg-white/[0.03] border-white/[0.06]">
        <CardContent className="p-6">
          {step === 1 && (
            <div className="space-y-5">
              <div>
                <Label className="text-white/60 text-sm mb-2 block">select cryptocurrency</Label>
                <Select value={selectedCrypto} onValueChange={(v) => { setSelectedCrypto(v); setStep(2); }}>
                  <SelectTrigger className="bg-white/[0.04] border-white/[0.08] text-white h-12">
                    <SelectValue placeholder="choose a cryptocurrency" />
                  </SelectTrigger>
                  <SelectContent className="bg-navy border-white/10">
                    {cryptos.map(c => (
                      <SelectItem key={c.value} value={c.value} className="text-white focus:bg-white/10 focus:text-white">
                        <span className="flex items-center gap-2">
                          <span className="text-primary font-mono">{c.icon}</span> {c.label}
                        </span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6">
              <div className="text-center">
                <p className="text-sm text-white/60 mb-2">send {cryptos.find(c => c.value === selectedCrypto)?.label} to this address:</p>
                {wallet ? (
                  <div className="bg-white/[0.04] border border-white/[0.08] rounded-xl p-4">
                    <p className="text-xs text-white/40 mb-2">{wallet.network || selectedCrypto} network</p>
                    <p className="text-sm font-mono text-primary break-all mb-3">{wallet.address}</p>
                    <Button variant="outline" size="sm" onClick={handleCopyAddress}
                      className="border-white/20 text-white hover:bg-white/5">
                      {copied ? <><Check className="w-3 h-3 mr-1" /> copied</> : <><Copy className="w-3 h-3 mr-1" /> copy address</>}
                    </Button>
                  </div>
                ) : (
                  <div className="bg-white/[0.04] border border-white/[0.08] rounded-xl p-6">
                    <p className="text-sm text-white/50">wallet address not configured yet. please contact support.</p>
                  </div>
                )}
              </div>

              <div className="space-y-4">
                <div>
                  <Label className="text-white/60 text-sm mb-2 block">amount (USD equivalent)</Label>
                  <Input type="number" value={amount} onChange={(e) => setAmount(e.target.value)}
                    placeholder="e.g. 500" className="bg-white/[0.04] border-white/[0.08] text-white h-12" />
                </div>
                <div>
                  <Label className="text-white/60 text-sm mb-2 block">transaction hash</Label>
                  <Input value={txHash} onChange={(e) => setTxHash(e.target.value)}
                    placeholder="paste your transaction hash" className="bg-white/[0.04] border-white/[0.08] text-white h-12" />
                </div>
              </div>

              <div className="flex gap-3">
                <Button variant="outline" onClick={() => setStep(1)} className="border-white/20 text-white hover:bg-white/5">
                  back
                </Button>
                <Button onClick={handleSubmit} disabled={!amount || !txHash || depositMutation.isPending}
                  className="flex-1 bg-primary text-primary-foreground h-12 font-semibold">
                  {depositMutation.isPending ? 'submitting...' : 'i have deposited'}
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Deposit History */}
      <Card className="bg-white/[0.03] border-white/[0.06]">
        <CardHeader><CardTitle className="text-lg font-display text-white">deposit history</CardTitle></CardHeader>
        <CardContent>
          {myDeposits.length === 0 ? (
            <p className="text-sm text-white/40 text-center py-6">no deposits yet</p>
          ) : (
            <div className="space-y-2">
              {myDeposits.map(d => (
                <div key={d.id} className="flex items-center justify-between p-3 rounded-xl bg-white/[0.02] border border-white/[0.04]">
                  <div>
                    <p className="text-sm font-medium text-white">${d.amount?.toLocaleString()}</p>
                    <p className="text-xs text-white/40">{d.cryptocurrency?.replace(/_/g, ' ')} · {new Date(d.created_date).toLocaleDateString()}</p>
                  </div>
                  <Badge className={`${statusColor[d.status]} text-xs flex items-center gap-1`}>
                    {statusIcon[d.status]} {d.status}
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