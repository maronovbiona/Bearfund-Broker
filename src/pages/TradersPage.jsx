import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, TrendingUp, Shield, Users, Filter } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Trader } from "@/api/entities";

const riskColor = { low: 'text-green-400 bg-green-500/10', medium: 'text-yellow-400 bg-yellow-500/10', high: 'text-red-400 bg-red-500/10' };

export default function TradersPage() {
  const [search, setSearch] = useState('');
  const [riskFilter, setRiskFilter] = useState('all');
  const [styleFilter, setStyleFilter] = useState('all');

  const { data: traders = [], isLoading } = useQuery({
    queryKey: ['traders'],
    queryFn: () => Trader.filter({ status: 'active' }),
  });

  const filtered = traders.filter(t => {
    const matchSearch = !search || t.name?.toLowerCase().includes(search.toLowerCase());
    const matchRisk = riskFilter === 'all' || t.risk_level === riskFilter;
    const matchStyle = styleFilter === 'all' || t.trading_style === styleFilter;
    return matchSearch && matchRisk && matchStyle;
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-display font-bold text-white flex items-center gap-2">
          <Users className="w-6 h-6 text-primary" /> copy trading marketplace
        </h1>
        <p className="text-sm text-white/40 mt-1">browse and copy top-performing traders</p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
          <Input value={search} onChange={(e) => setSearch(e.target.value)}
            placeholder="search traders..." className="pl-10 bg-white/[0.04] border-white/[0.08] text-white h-10" />
        </div>
        <Select value={riskFilter} onValueChange={setRiskFilter}>
          <SelectTrigger className="w-40 bg-white/[0.04] border-white/[0.08] text-white h-10">
            <SelectValue placeholder="risk level" />
          </SelectTrigger>
          <SelectContent className="bg-navy border-white/10">
            <SelectItem value="all" className="text-white focus:bg-white/10 focus:text-white">all risks</SelectItem>
            <SelectItem value="low" className="text-white focus:bg-white/10 focus:text-white">low</SelectItem>
            <SelectItem value="medium" className="text-white focus:bg-white/10 focus:text-white">medium</SelectItem>
            <SelectItem value="high" className="text-white focus:bg-white/10 focus:text-white">high</SelectItem>
          </SelectContent>
        </Select>
        <Select value={styleFilter} onValueChange={setStyleFilter}>
          <SelectTrigger className="w-44 bg-white/[0.04] border-white/[0.08] text-white h-10">
            <SelectValue placeholder="style" />
          </SelectTrigger>
          <SelectContent className="bg-navy border-white/10">
            <SelectItem value="all" className="text-white focus:bg-white/10 focus:text-white">all styles</SelectItem>
            <SelectItem value="scalper" className="text-white focus:bg-white/10 focus:text-white">scalper</SelectItem>
            <SelectItem value="day_trader" className="text-white focus:bg-white/10 focus:text-white">day trader</SelectItem>
            <SelectItem value="swing_trader" className="text-white focus:bg-white/10 focus:text-white">swing trader</SelectItem>
            <SelectItem value="position_trader" className="text-white focus:bg-white/10 focus:text-white">position trader</SelectItem>
            <SelectItem value="algorithmic" className="text-white focus:bg-white/10 focus:text-white">algorithmic</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1,2,3,4,5,6].map(i => (
            <Card key={i} className="bg-white/[0.03] border-white/[0.06] animate-pulse">
              <CardContent className="p-6 h-48" />
            </Card>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-white/40">no traders found</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((trader, i) => (
            <motion.div key={trader.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
              <Card className="bg-white/[0.03] border-white/[0.06] hover:border-primary/20 transition-all">
                <CardContent className="p-5">
                  <div className="flex items-center gap-3 mb-4">
                    <img src={trader.photo_url || `https://ui-avatars.com/api/?name=${trader.name}&background=C9A84C&color=fff&size=80`}
                      alt={trader.name} className="w-11 h-11 rounded-full object-cover border-2 border-primary/30" />
                    <div>
                      <h3 className="text-sm font-semibold text-white">{trader.name?.toLowerCase()}</h3>
                      <p className="text-xs text-white/40">{trader.trading_style?.replace(/_/g, ' ')} · {trader.years_experience || 0}y exp</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 mb-4">
                    <div>
                      <p className="text-xs text-white/40">win rate</p>
                      <p className="text-sm font-semibold text-green-400">{trader.win_rate}%</p>
                    </div>
                    <div>
                      <p className="text-xs text-white/40">monthly return</p>
                      <p className="text-sm font-semibold text-primary">+{trader.monthly_return}%</p>
                    </div>
                    <div>
                      <p className="text-xs text-white/40">risk</p>
                      <Badge className={`${riskColor[trader.risk_level]} text-[10px]`}>{trader.risk_level}</Badge>
                    </div>
                    <div>
                      <p className="text-xs text-white/40">copiers</p>
                      <p className="text-sm font-semibold text-white/70">{(trader.total_copiers || 0).toLocaleString()}</p>
                    </div>
                  </div>

                  <Link to={`/dashboard/trader/${trader.id}`}>
                    <Button className="w-full bg-primary/10 text-primary hover:bg-primary/20 border border-primary/20 text-sm">
                      view & copy trader
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}