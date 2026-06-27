import React, { useState } from 'react';
import { useAuth } from '@/lib/AuthContext';
import { useMutation } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Settings, User, Upload, Shield, CheckCircle2, Clock, XCircle } from 'lucide-react';
import { toast } from "sonner";

export default function SettingsPage() {
  const { user } = useAuth();
  const [phone, setPhone] = useState(user?.phone || '');
  const [country, setCountry] = useState(user?.country || '');

  const updateMutation = useMutation({
    mutationFn: async (data) => { console.log('Profile update (stub):', data); return data; },
    onSuccess: () => toast.success('profile updated!'),
  });

  const kycMutation = useMutation({
    mutationFn: async (file) => {
      console.log('File upload stub - integrate with Firebase Storage or your backend');
    },
    onSuccess: () => toast.success('kyc document uploaded!'),
  });

  const kycStatusColor = { not_submitted: 'bg-white/5 text-white/40', pending: 'bg-yellow-500/10 text-yellow-400', approved: 'bg-green-500/10 text-green-400', rejected: 'bg-red-500/10 text-red-400' };
  const kycStatusIcon = { not_submitted: null, pending: <Clock className="w-3.5 h-3.5" />, approved: <CheckCircle2 className="w-3.5 h-3.5" />, rejected: <XCircle className="w-3.5 h-3.5" /> };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-display font-bold text-white flex items-center gap-2">
          <Settings className="w-6 h-6 text-primary" /> settings
        </h1>
        <p className="text-sm text-white/40 mt-1">manage your account settings</p>
      </div>

      {/* Profile */}
      <Card className="bg-white/[0.03] border-white/[0.06]">
        <CardHeader><CardTitle className="text-lg font-display text-white flex items-center gap-2"><User className="w-5 h-5" /> profile</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label className="text-white/60 text-sm mb-2 block">full name</Label>
              <Input value={user?.full_name || ''} disabled className="bg-white/[0.02] border-white/[0.06] text-white/50" />
            </div>
            <div>
              <Label className="text-white/60 text-sm mb-2 block">email</Label>
              <Input value={user?.email || ''} disabled className="bg-white/[0.02] border-white/[0.06] text-white/50" />
            </div>
            <div>
              <Label className="text-white/60 text-sm mb-2 block">phone</Label>
              <Input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="your phone number"
                className="bg-white/[0.04] border-white/[0.08] text-white" />
            </div>
            <div>
              <Label className="text-white/60 text-sm mb-2 block">country</Label>
              <Input value={country} onChange={(e) => setCountry(e.target.value)} placeholder="your country"
                className="bg-white/[0.04] border-white/[0.08] text-white" />
            </div>
          </div>
          <Button onClick={() => updateMutation.mutate({ phone, country })} disabled={updateMutation.isPending}
            className="bg-primary text-primary-foreground text-sm">
            save changes
          </Button>
        </CardContent>
      </Card>

      {/* KYC */}
      <Card className="bg-white/[0.03] border-white/[0.06]">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg font-display text-white flex items-center gap-2"><Shield className="w-5 h-5" /> kyc verification</CardTitle>
            <Badge className={kycStatusColor[user?.kyc_status || 'not_submitted']}>
              {kycStatusIcon[user?.kyc_status || 'not_submitted']}
              <span className="ml-1">{(user?.kyc_status || 'not_submitted').replace(/_/g, ' ')}</span>
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-white/40 mb-4">upload a valid government-issued id to verify your identity</p>
          <label className="cursor-pointer">
            <div className="border-2 border-dashed border-white/10 rounded-xl p-8 text-center hover:border-primary/30 transition-colors">
              <Upload className="w-8 h-8 text-white/20 mx-auto mb-2" />
              <p className="text-sm text-white/40">click to upload document</p>
              <p className="text-xs text-white/25 mt-1">pdf, jpg, png — max 10mb</p>
            </div>
            <input type="file" className="hidden" accept=".pdf,.jpg,.jpeg,.png"
              onChange={(e) => e.target.files?.[0] && kycMutation.mutate(e.target.files[0])} />
          </label>
        </CardContent>
      </Card>
    </div>
  );
}