import React, { useState } from 'react';
import { useAuth } from '@/lib/AuthContext';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Headphones, Send, Plus, ArrowLeft } from 'lucide-react';
import { toast } from "sonner";
import { SupportTicket } from "@/api/entities";

export default function SupportPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [creating, setCreating] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [reply, setReply] = useState('');

  const { data: tickets = [] } = useQuery({
    queryKey: ['my-tickets', user?.id],
    queryFn: () => SupportTicket.filter({ user_id: user?.id }, '-created_date'),
    enabled: !!user?.id,
  });

  const createMutation = useMutation({
    mutationFn: (data) => SupportTicket.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-tickets'] });
      setCreating(false);
      setSubject('');
      setMessage('');
      toast.success('ticket created!');
    },
  });

  const replyMutation = useMutation({
    mutationFn: async () => {
      const updated = [
        ...(selectedTicket.messages || []),
        { sender: user.full_name || user.email, sender_role: 'user', content: reply, timestamp: new Date().toISOString() }
      ];
      await SupportTicket.update(selectedTicket.id, { messages: updated });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-tickets'] });
      setReply('');
      toast.success('reply sent!');
    },
  });

  const handleCreate = () => {
    if (!subject || !message) return;
    createMutation.mutate({
      user_id: user.id,
      user_email: user.email,
      user_name: user.full_name,
      subject,
      messages: [{ sender: user.full_name || user.email, sender_role: 'user', content: message, timestamp: new Date().toISOString() }],
    });
  };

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
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg font-display text-white">{ticket.subject}</CardTitle>
              <Badge className={statusColor[ticket.status]}>{ticket.status?.replace(/_/g, ' ')}</Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {(ticket.messages || []).map((msg, i) => (
                <div key={i} className={`p-3 rounded-xl ${msg.sender_role === 'user' ? 'bg-primary/5 border border-primary/10 ml-8' : 'bg-white/[0.03] border border-white/[0.06] mr-8'}`}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-medium text-white/60">{msg.sender}</span>
                    <span className="text-[10px] text-white/30">{new Date(msg.timestamp).toLocaleString()}</span>
                  </div>
                  <p className="text-sm text-white/70">{msg.content}</p>
                </div>
              ))}
            </div>
            {ticket.status !== 'closed' && (
              <div className="flex gap-2">
                <Input value={reply} onChange={(e) => setReply(e.target.value)} placeholder="type your reply..."
                  className="bg-white/[0.04] border-white/[0.08] text-white" />
                <Button onClick={() => replyMutation.mutate()} disabled={!reply || replyMutation.isPending}
                  className="bg-primary text-primary-foreground px-4">
                  <Send className="w-4 h-4" />
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold text-white flex items-center gap-2">
            <Headphones className="w-6 h-6 text-primary" /> support center
          </h1>
          <p className="text-sm text-white/40 mt-1">get help from our team</p>
        </div>
        <Button onClick={() => setCreating(!creating)} className="bg-primary text-primary-foreground text-sm">
          <Plus className="w-4 h-4 mr-1" /> new ticket
        </Button>
      </div>

      {creating && (
        <Card className="bg-white/[0.03] border-white/[0.06]">
          <CardContent className="p-6 space-y-4">
            <div>
              <Label className="text-white/60 text-sm mb-2 block">subject</Label>
              <Input value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="what do you need help with?"
                className="bg-white/[0.04] border-white/[0.08] text-white" />
            </div>
            <div>
              <Label className="text-white/60 text-sm mb-2 block">message</Label>
              <Textarea value={message} onChange={(e) => setMessage(e.target.value)} placeholder="describe your issue..."
                className="bg-white/[0.04] border-white/[0.08] text-white min-h-24" />
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setCreating(false)} className="border-white/20 text-white hover:bg-white/5">cancel</Button>
              <Button onClick={handleCreate} disabled={createMutation.isPending} className="bg-primary text-primary-foreground">submit ticket</Button>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="space-y-2">
        {tickets.length === 0 ? (
          <Card className="bg-white/[0.03] border-white/[0.06]">
            <CardContent className="p-8 text-center">
              <p className="text-white/40 text-sm">no support tickets yet</p>
            </CardContent>
          </Card>
        ) : tickets.map(ticket => (
          <Card key={ticket.id} className="bg-white/[0.03] border-white/[0.06] hover:border-primary/20 transition-all cursor-pointer"
            onClick={() => setSelectedTicket(ticket)}>
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-white">{ticket.subject}</p>
                <p className="text-xs text-white/40">{new Date(ticket.created_date).toLocaleDateString()} · {(ticket.messages || []).length} messages</p>
              </div>
              <Badge className={statusColor[ticket.status]}>{ticket.status?.replace(/_/g, ' ')}</Badge>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}