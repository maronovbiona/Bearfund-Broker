import React from 'react';
import { useAuth } from '@/lib/AuthContext';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Bell, Check, ArrowDownToLine, ArrowUpFromLine, Users, Headphones } from 'lucide-react';
import { Notification } from "@/api/entities";

const typeIcon = { deposit: ArrowDownToLine, withdrawal: ArrowUpFromLine, trade: Users, support: Headphones, system: Bell, admin: Bell };
const typeColor = { deposit: 'text-green-400 bg-green-500/10', withdrawal: 'text-blue-400 bg-blue-500/10', trade: 'text-primary bg-primary/10', support: 'text-purple-400 bg-purple-500/10', system: 'text-white/60 bg-white/5', admin: 'text-yellow-400 bg-yellow-500/10' };

export default function AdminNotifications() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: notifications = [] } = useQuery({
    queryKey: ['admin-notifications', user?.id],
    queryFn: () => Notification.filter({ user_id: user?.id }, '-created_date'),
    enabled: !!user?.id,
  });

  const markReadMutation = useMutation({
    mutationFn: (id) => Notification.update(id, { is_read: true }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-notifications'] }),
  });

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-display font-bold text-white flex items-center gap-2">
        <Bell className="w-6 h-6 text-primary" /> admin notifications
      </h1>
      {notifications.length === 0 ? (
        <Card className="bg-white/[0.03] border-white/[0.06]">
          <CardContent className="p-8 text-center"><p className="text-white/40 text-sm">no notifications</p></CardContent>
        </Card>
      ) : (
        <div className="space-y-2">
          {notifications.map(n => {
            const Icon = typeIcon[n.type] || Bell;
            const color = typeColor[n.type] || typeColor.system;
            return (
              <Card key={n.id} className={`bg-white/[0.03] border-white/[0.06] cursor-pointer ${!n.is_read ? 'border-l-2 border-l-primary' : ''}`}
                onClick={() => !n.is_read && markReadMutation.mutate(n.id)}>
                <CardContent className="p-4 flex items-start gap-3">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${color}`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="flex-1">
                    <p className={`text-sm font-medium ${n.is_read ? 'text-white/60' : 'text-white'}`}>{n.title}</p>
                    <p className="text-xs text-white/40 mt-0.5">{n.message}</p>
                    <p className="text-[10px] text-white/25 mt-1">{new Date(n.created_date).toLocaleString()}</p>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}