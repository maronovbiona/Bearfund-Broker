import React from 'react';
import { motion } from 'framer-motion';
import { Star } from 'lucide-react';

const testimonials = [
  { name: 'james r.', role: 'retail investor', text: 'bearfund transformed my portfolio. the ai copy trading feature helped me achieve consistent monthly returns without spending hours analyzing markets, but you also have to be careful and start small.', rating: 4 },
  { name: 'aisha m.', role: 'crypto trader', text: 'the crypto deposit process is seamless and secure. i love that i can fund my account instantly and start copying top traders right away.', rating: 3 },
  { name: 'carlos d.', role: 'professional trader', text: 'as a professional trader on the platform, bearfund gives me the tools and audience to share my strategies while earning from my performance, but the tools tend to be slow to process.', rating: 4.5 },
  { name: 'linda k.', role: 'beginner investor', text: 'i knew nothing about trading before bearfund. now i just copy the top traders and my investments have been growing steadily. it is incredibly easy.', rating: 3.5 },
];

export default function Testimonials() {
  return (
    <section className="py-24 bg-navy relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
          className="text-center mb-16">
          <h2 className="text-3xl lg:text-5xl font-display font-bold text-white mb-4">trusted by investors worldwide</h2>
          <p className="text-white/40 text-lg">hear from our community of successful traders and investors</p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {testimonials.map((t, i) => (
            <motion.div
              key={t.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="bg-white/[0.03] border border-white/[0.06] rounded-2xl p-8"
            >
              <div className="flex gap-1 mb-4">
                {Array(Math.round(t.rating)).fill(0).map((_, j) => (
                  <Star key={j} className="w-4 h-4 fill-primary text-primary" />
                ))}
              </div>
              <p className="text-white/60 text-sm leading-relaxed mb-6">"{t.text}"</p>
              <div>
                <p className="text-sm font-semibold text-white">{t.name}</p>
                <p className="text-xs text-white/40">{t.role}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}