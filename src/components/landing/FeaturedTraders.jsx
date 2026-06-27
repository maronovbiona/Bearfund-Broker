import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Button } from "@/components/ui/button";
import { TrendingUp, Shield, Users, ArrowRight } from 'lucide-react';

const traders = [
  { name: 'Marcus Chen', style: 'algorithmic', winRate: 87, monthlyReturn: 12.4, risk: 'medium', copiers: 3240, photo: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop&crop=face' },
  { name: 'Sarah Williams', style: 'swing trader', winRate: 92, monthlyReturn: 8.7, risk: 'low', copiers: 5120, photo: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&h=200&fit=crop&crop=face' },
  { name: 'David Park', style: 'day trader', winRate: 78, monthlyReturn: 18.2, risk: 'high', copiers: 2890, photo: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200&h=200&fit=crop&crop=face' },
  { name: 'Elena Volkov', style: 'scalper', winRate: 84, monthlyReturn: 15.6, risk: 'medium', copiers: 4100, photo: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=200&h=200&fit=crop&crop=face' },
];

const riskColor = { low: 'text-green-400', medium: 'text-yellow-400', high: 'text-red-400' };

export default function FeaturedTraders() {
  return (
    <section id="traders" className="py-24 bg-navy-dark relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
          className="text-center mb-16">
          <h2 className="text-3xl lg:text-5xl font-display font-bold text-white mb-4">top performing traders</h2>
          <p className="text-white/40 text-lg max-w-2xl mx-auto">copy the strategies of our best traders and earn alongside them</p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {traders.map((trader, i) => (
            <motion.div
              key={trader.name}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="group bg-white/[0.03] border border-white/[0.06] rounded-2xl p-6 hover:border-primary/20 transition-all duration-300"
            >
              <div className="flex items-center gap-3 mb-5">
                <img src={trader.photo} alt={trader.name} className="w-12 h-12 rounded-full object-cover border-2 border-primary/30" />
                <div>
                  <h3 className="text-sm font-semibold text-white">{trader.name.toLowerCase()}</h3>
                  <p className="text-xs text-white/40">{trader.style}</p>
                </div>
              </div>

              <div className="space-y-3 mb-6">
                <div className="flex justify-between items-center">
                  <span className="text-xs text-white/40 flex items-center gap-1.5"><TrendingUp className="w-3 h-3" /> win rate</span>
                  <span className="text-sm font-semibold text-green-400">{trader.winRate}%</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-xs text-white/40">monthly return</span>
                  <span className="text-sm font-semibold text-primary">+{trader.monthlyReturn}%</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-xs text-white/40 flex items-center gap-1.5"><Shield className="w-3 h-3" /> risk</span>
                  <span className={`text-sm font-semibold ${riskColor[trader.risk]}`}>{trader.risk}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-xs text-white/40 flex items-center gap-1.5"><Users className="w-3 h-3" /> copiers</span>
                  <span className="text-sm font-semibold text-white/70">{trader.copiers.toLocaleString()}</span>
                </div>
              </div>

              <Link to="/register">
                <Button className="w-full bg-primary/10 text-primary hover:bg-primary/20 border border-primary/20 text-sm">
                  copy trader
                </Button>
              </Link>
            </motion.div>
          ))}
        </div>

        <div className="text-center mt-10">
          <Link to="/register">
            <Button variant="outline" className="border-white/15 text-white hover:bg-white/5 px-8">
              view all traders <ArrowRight className="ml-2 w-4 h-4" />
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
}