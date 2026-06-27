import React from 'react';
import { motion } from 'framer-motion';
import { Brain, Zap, Award, Shield, Lock, Headphones } from 'lucide-react';

const features = [
  { icon: Brain, title: 'ai copy trading', description: 'automatically replicate strategies of top-performing traders using advanced ai algorithms' },
  { icon: Zap, title: 'fast deposits', description: 'instant crypto deposits with support for 10+ major cryptocurrencies' },
  { icon: Award, title: 'professional traders', description: 'access 100+ verified professional traders with proven track records' },
  { icon: Shield, title: 'risk management', description: 'advanced tools to manage your risk with stop-loss, take-profit and portfolio diversification' },
  { icon: Lock, title: 'secure funds', description: 'bank-grade encryption, cold storage, and multi-signature wallet protection' },
  { icon: Headphones, title: '24/7 support', description: 'round-the-clock technical support from our dedicated team of experts' },
];

export default function WhyBearfund() {
  return (
    <section id="why" className="py-24 bg-navy relative overflow-hidden">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-primary/[0.03] rounded-full blur-3xl" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
          className="text-center mb-16">
          <h2 className="text-3xl lg:text-5xl font-display font-bold text-white mb-4">why choose bearfund</h2>
          <p className="text-white/40 text-lg max-w-2xl mx-auto">built for modern investors who demand performance, security, and innovation</p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, i) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="group relative bg-white/[0.02] border border-white/[0.06] rounded-2xl p-8 hover:border-primary/20 transition-all duration-500"
            >
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-5 group-hover:bg-primary/20 transition-colors">
                <feature.icon className="w-6 h-6 text-primary" />
              </div>
              <h3 className="text-lg font-display font-semibold text-white mb-3">{feature.title}</h3>
              <p className="text-sm text-white/40 leading-relaxed">{feature.description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}