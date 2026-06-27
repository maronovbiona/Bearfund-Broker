import React from 'react';
import { useAuth } from '@/lib/AuthContext';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Bell, Check, ArrowDownToLine, ArrowUpFromLine, TrendingUp, Headphones, Info } from 'lucide-react';
import { Notification } from "@/api/entities";

const typeIcon = {
  deposit: ArrowDownToLine,
  withdrawal: ArrowUpFromLine,
  trade: TrendingUp,
  support: Headphones,
  system: Info,
  admin: Bell,
};

const typeColor = {
  deposit: 'text-green-400 bg-green-500/10',
  withdrawal: 'text-blue-400 bg-blue-500/10',
  trade: 'text-primary bg-primary/10',
  support: 'text-purple-400 bg-purple-500/10',
  system: 'text-white/60 bg-white/5',
  admin: 'text-yellow-400 bg-yellow-500/10',
};

export default function NotificationsPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: notifications = [] } = useQuery({
    queryKey: ['notifications', user?.id],
    queryFn: () => Notification.filter({ user_id: user?.id }, '-created_date'),
    enabled: !!user?.id,
  });

  const markReadMutation = useMutation({
    mutationFn: (id) => Notification.update(id, { is_read: true }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['notifications'] }),
  });

  const markAllMutation = useMutation({
    mutationFn: async () => {
      const unread = notifications.filter(n => !n.is_read);
      await Promise.all(unread.map(n => Notification.update(n.id, { is_read: true })));
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['notifications'] }),
  });

  const unreadCount = notifications.filter(n => !n.is_read).length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold text-white flex items-center gap-2">
            <Bell className="w-6 h-6 text-primary" /> notifications
          </h1>
          <p className="text-sm text-white/40 mt-1">{unreadCount} unread</p>
        </div>
        {unreadCount > 0 && (
          <Button variant="outline" size="sm" onClick={() => markAllMutation.mutate()}
            className="border-white/20 text-white hover:bg-white/5 text-xs">
            <Check className="w-3 h-3 mr-1" /> mark all read
          </Button>
        )}
      </div>

      {notifications.length === 0 ? (
        <Card className="bg-white/[0.03] border-white/[0.06]">
          <CardContent className="p-8 text-center">
            <p className="text-white/40 text-sm">no notifications yet</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-2">
          {notifications.map(notif => {
            const Icon = typeIcon[notif.type] || Bell;
            const color = typeColor[notif.type] || typeColor.system;
            return (
              <Card key={notif.id}
                className={`bg-white/[0.03] border-white/[0.06] cursor-pointer transition-all ${!notif.is_read ? 'border-l-2 border-l-primary' : ''}`}
                onClick={() => !notif.is_read && markReadMutation.mutate(notif.id)}>
                <CardContent className="p-4 flex items-start gap-3">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${color}`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm font-medium ${notif.is_read ? 'text-white/60' : 'text-white'}`}>{notif.title}</p>
                    <p className="text-xs text-white/40 mt-0.5">{notif.message}</p>
                    <p className="text-[10px] text-white/25 mt-1">{new Date(notif.created_date).toLocaleString()}</p>
                  </div>
                  {!notif.is_read && <div className="w-2 h-2 rounded-full bg-primary flex-shrink-0 mt-2" />}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}