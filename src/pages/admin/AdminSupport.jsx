import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Headphones, Send, ArrowLeft } from 'lucide-react';
import { toast } from "sonner";
import { SupportTicket, Notification } from "@/api/entities";

export default function AdminSupport() {
  const queryClient = useQueryClient();
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [reply, setReply] = useState('');

  const { data: tickets = [] } = useQuery({
    queryKey: ['admin-tickets'],
    queryFn: () => SupportTicket.list('-created_date', 100),
  });

  const replyMutation = useMutation({
    mutationFn: async () => {
      const updated = [
        ...(selectedTicket.messages || []),
        { sender: 'admin', sender_role: 'admin', content: reply, timestamp: new Date().toISOString() }
      ];
      await SupportTicket.update(selectedTicket.id, { messages: updated, status: 'in_progress' });
      await Notification.create({
        user_id: selectedTicket.user_id,
        title: 'support reply',
        message: `you have a new reply on your ticket: "${selectedTicket.subject}"`,
        type: 'support',
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-tickets'] });
      setReply('');
      toast.success('reply sent!');
    },
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, status }) => SupportTicket.update(id, { status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-tickets'] });
      toast.success('status updated!');
    },
  });

  const statusColor = { open: 'bg-blue-500/10 text-blue-400', in_progress: 'bg-yellow-500/10 text-yellow-400', resolved: 'bg-green-500/10 text-green-400', closed: 'bg-white/5 text-white/40' };

  if (selectedTicket) {
    const ticket = tickets.find(t => t.id === selectedTicket.id) || selectedTicket;
    return (
      <div className="space-y-6">
        <button onClick={() => setSelectedTicket(null)} className="inline-flex items-center gap-2 text-sm text-white/40 hover:text-primary">
          <ArrowLeft className="w-4 h-4" /> back to tickets
        </button>
        <Card className="bg-white/[0.03] border-white/[0.06]">
          <CardHeader>
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div>
                <CardTitle className="text-lg font-display text-white">{ticket.subject}</CardTitle>
                <p className="text-xs text-white/40 mt-1">{ticket.user_email} · {ticket.user_name}</p>
              </div>
              <Select value={ticket.status} onValueChange={(v) => statusMutation.mutate({ id: ticket.id, status: v })}>
                <SelectTrigger className="w-36 bg-white/[0.04] border-white/[0.08] text-white h-8 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-navy border-white/10">
                  <SelectItem value="open" className="text-white focus:bg-white/10 focus:text-white">open</SelectItem>
                  <SelectItem value="in_progress" className="text-white focus:bg-white/10 focus:text-white">in progress</SelectItem>
                  <SelectItem value="resolved" className="text-white focus:bg-white/10 focus:text-white">resolved</SelectItem>
                  <SelectItem value="closed" className="text-white focus:bg-white/10 focus:text-white">closed</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {(ticket.messages || []).map((msg, i) => (
                <div key={i} className={`p-3 rounded-xl ${msg.sender_role === 'admin' ? 'bg-primary/5 border border-primary/10 ml-8' : 'bg-white/[0.03] border border-white/[0.06] mr-8'}`}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-medium text-white/60">{msg.sender} ({msg.sender_role})</span>
                    <span className="text-[10px] text-white/30">{new Date(msg.timestamp).toLocaleString()}</span>
                  </div>
                  <p className="text-sm text-white/70">{msg.content}</p>
                </div>
              ))}
            </div>
            <div className="flex gap-2">
              <Input value={reply} onChange={(e) => setReply(e.target.value)} placeholder="type admin reply..."
                className="bg-white/[0.04] border-white/[0.08] text-white" />
              <Button onClick={() => replyMutation.mutate()} disabled={!reply || replyMutation.isPending}
                className="bg-primary text-primary-foreground px-4">
                <Send className="w-4 h-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-display font-bold text-white flex items-center gap-2">
        <Headphones className="w-6 h-6 text-primary" /> support inbox
      </h1>
      <div className="space-y-2">
        {tickets.length === 0 ? (
          <Card className="bg-white/[0.03] border-white/[0.06]">
            <CardContent className="p-8 text-center"><p className="text-white/40 text-sm">no tickets</p></CardContent>
          </Card>
        ) : tickets.map(ticket => (
          <Card key={ticket.id} className="bg-white/[0.03] border-white/[0.06] hover:border-primary/20 transition-all cursor-pointer"
            onClick={() => setSelectedTicket(ticket)}>
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-white">{ticket.subject}</p>
                <p className="text-xs text-white/40">{ticket.user_email} · {(ticket.messages || []).length} messages</p>
              </div>
              <Badge className={statusColor[ticket.status]}>{ticket.status?.replace(/_/g, ' ')}</Badge>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}