import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { TrendingUp, Plus, Edit, Trash2 } from 'lucide-react';
import { toast } from "sonner";
import { Trader } from "@/api/entities";

const emptyTrader = { name: '', bio: '', trading_style: 'day_trader', win_rate: 75, monthly_return: 10, max_drawdown: 15, risk_level: 'medium', years_experience: 3, total_copiers: 0, total_profit: 0, is_featured: false, status: 'active', photo_url: '' };

export default function AdminTraders() {
  const queryClient = useQueryClient();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyTrader);

  const { data: traders = [] } = useQuery({
    queryKey: ['admin-traders'],
    queryFn: () => Trader.list(),
  });

  const saveMutation = useMutation({
    mutationFn: (data) => editing ? Trader.update(editing.id, data) : Trader.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-traders'] });
      setDialogOpen(false);
      toast.success(editing ? 'trader updated!' : 'trader created!');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => Trader.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-traders'] });
      toast.success('trader deleted!');
    },
  });

  const openCreate = () => { setEditing(null); setForm(emptyTrader); setDialogOpen(true); };
  const openEdit = (t) => { setEditing(t); setForm(t); setDialogOpen(true); };
  const updateField = (field, value) => setForm(prev => ({ ...prev, [field]: value }));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-display font-bold text-white flex items-center gap-2">
          <TrendingUp className="w-6 h-6 text-primary" /> trader management
        </h1>
        <Button onClick={openCreate} className="bg-primary text-primary-foreground text-sm">
          <Plus className="w-4 h-4 mr-1" /> add trader
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {traders.map(t => (
          <Card key={t.id} className="bg-white/[0.03] border-white/[0.06]">
            <CardContent className="p-5">
              <div className="flex items-center gap-3 mb-3">
                <img src={t.photo_url || `https://ui-avatars.com/api/?name=${t.name}&background=C9A84C&color=fff&size=80`}
                  alt={t.name} className="w-10 h-10 rounded-full object-cover border border-primary/30" />
                <div>
                  <p className="text-sm font-semibold text-white">{t.name}</p>
                  <p className="text-xs text-white/40">{t.trading_style?.replace(/_/g, ' ')}</p>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2 mb-3 text-center">
                <div><p className="text-xs text-white/40">win</p><p className="text-sm font-semibold text-green-400">{t.win_rate}%</p></div>
                <div><p className="text-xs text-white/40">return</p><p className="text-sm font-semibold text-primary">{t.monthly_return}%</p></div>
                <div><p className="text-xs text-white/40">risk</p><p className="text-sm font-semibold text-white/60">{t.risk_level}</p></div>
              </div>
              <div className="flex gap-2">
                <Button size="sm" variant="outline" onClick={() => openEdit(t)}
                  className="flex-1 border-white/20 text-white hover:bg-white/5 text-xs">
                  <Edit className="w-3 h-3 mr-1" /> edit
                </Button>
                <Button size="sm" variant="outline" onClick={() => deleteMutation.mutate(t.id)}
                  className="border-red-500/20 text-red-400 hover:bg-red-500/10 text-xs">
                  <Trash2 className="w-3 h-3" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="bg-navy border-white/10 text-white max-w-lg max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-display">{editing ? 'edit trader' : 'create trader'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-white/60 text-sm mb-1 block">name</Label>
                <Input value={form.name} onChange={(e) => updateField('name', e.target.value)}
                  className="bg-white/[0.04] border-white/[0.08] text-white" />
              </div>
              <div>
                <Label className="text-white/60 text-sm mb-1 block">photo url</Label>
                <Input value={form.photo_url} onChange={(e) => updateField('photo_url', e.target.value)}
                  className="bg-white/[0.04] border-white/[0.08] text-white" />
              </div>
            </div>
            <div>
              <Label className="text-white/60 text-sm mb-1 block">bio</Label>
              <Textarea value={form.bio} onChange={(e) => updateField('bio', e.target.value)}
                className="bg-white/[0.04] border-white/[0.08] text-white" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-white/60 text-sm mb-1 block">style</Label>
                <Select value={form.trading_style} onValueChange={(v) => updateField('trading_style', v)}>
                  <SelectTrigger className="bg-white/[0.04] border-white/[0.08] text-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-navy border-white/10">
                    <SelectItem value="scalper" className="text-white focus:bg-white/10 focus:text-white">scalper</SelectItem>
                    <SelectItem value="day_trader" className="text-white focus:bg-white/10 focus:text-white">day trader</SelectItem>
                    <SelectItem value="swing_trader" className="text-white focus:bg-white/10 focus:text-white">swing trader</SelectItem>
                    <SelectItem value="position_trader" className="text-white focus:bg-white/10 focus:text-white">position trader</SelectItem>
                    <SelectItem value="algorithmic" className="text-white focus:bg-white/10 focus:text-white">algorithmic</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-white/60 text-sm mb-1 block">risk level</Label>
                <Select value={form.risk_level} onValueChange={(v) => updateField('risk_level', v)}>
                  <SelectTrigger className="bg-white/[0.04] border-white/[0.08] text-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-navy border-white/10">
                    <SelectItem value="low" className="text-white focus:bg-white/10 focus:text-white">low</SelectItem>
                    <SelectItem value="medium" className="text-white focus:bg-white/10 focus:text-white">medium</SelectItem>
                    <SelectItem value="high" className="text-white focus:bg-white/10 focus:text-white">high</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <Label className="text-white/60 text-sm mb-1 block">win rate %</Label>
                <Input type="number" value={form.win_rate} onChange={(e) => updateField('win_rate', parseFloat(e.target.value))}
                  className="bg-white/[0.04] border-white/[0.08] text-white" />
              </div>
              <div>
                <Label className="text-white/60 text-sm mb-1 block">monthly return %</Label>
                <Input type="number" value={form.monthly_return} onChange={(e) => updateField('monthly_return', parseFloat(e.target.value))}
                  className="bg-white/[0.04] border-white/[0.08] text-white" />
              </div>
              <div>
                <Label className="text-white/60 text-sm mb-1 block">experience (yrs)</Label>
                <Input type="number" value={form.years_experience} onChange={(e) => updateField('years_experience', parseFloat(e.target.value))}
                  className="bg-white/[0.04] border-white/[0.08] text-white" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-white/60 text-sm mb-1 block">copiers</Label>
                <Input type="number" value={form.total_copiers} onChange={(e) => updateField('total_copiers', parseFloat(e.target.value))}
                  className="bg-white/[0.04] border-white/[0.08] text-white" />
              </div>
              <div>
                <Label className="text-white/60 text-sm mb-1 block">max drawdown %</Label>
                <Input type="number" value={form.max_drawdown} onChange={(e) => updateField('max_drawdown', parseFloat(e.target.value))}
                  className="bg-white/[0.04] border-white/[0.08] text-white" />
              </div>
            </div>
            <Button onClick={() => saveMutation.mutate(form)} disabled={saveMutation.isPending}
              className="w-full bg-primary text-primary-foreground font-semibold">
              {saveMutation.isPending ? 'saving...' : editing ? 'update trader' : 'create trader'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}