import React from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown } from 'lucide-react';

const markets = [
  { name: 'forex', pairs: ['EUR/USD', 'GBP/USD', 'USD/JPY', 'AUD/USD'], icon: '💱', description: 'trade major & minor currency pairs with tight spreads' },
  { name: 'crypto', pairs: ['BTC/USD', 'ETH/USD', 'SOL/USD', 'BNB/USD'], icon: '₿', description: 'access 50+ cryptocurrencies 24/7' },
  { name: 'stocks', pairs: ['AAPL', 'TSLA', 'AMZN', 'GOOGL'], icon: '📈', description: 'invest in global stock markets' },
  { name: 'commodities', pairs: ['Gold', 'Silver', 'Oil', 'Gas'], icon: '🥇', description: 'trade precious metals and energy' },
  { name: 'indices', pairs: ['S&P 500', 'NASDAQ', 'DAX', 'FTSE'], icon: '📊', description: 'access major global indices' },
];

const livePrices = [
  { name: 'BTC/USD', price: '67,842.50', change: '+2.34%', up: true },
  { name: 'EUR/USD', price: '1.0847', change: '+0.12%', up: true },
  { name: 'Gold', price: '2,341.80', change: '-0.45%', up: false },
  { name: 'S&P 500', price: '5,234.18', change: '+0.89%', up: true },
  { name: 'ETH/USD', price: '3,456.20', change: '+1.67%', up: true },
  { name: 'TSLA', price: '178.32', change: '-1.23%', up: false },
];

export default function MarketOverview() {
  return (
    <section id="markets" className="py-24 bg-navy-dark relative">
      <div className="absolute inset-0 bg-gradient-to-b from-navy-dark via-navy/50 to-navy-dark" />
      
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
          className="text-center mb-16">
          <h2 className="text-3xl lg:text-5xl font-display font-bold text-white mb-4">global markets at your fingertips</h2>
          <p className="text-white/40 text-lg max-w-2xl mx-auto">trade forex, crypto, stocks, commodities and indices — all from one powerful platform</p>
        </motion.div>

        {/* Live ticker */}
        <div className="mb-16 overflow-hidden">
          <div className="flex gap-6 animate-[scroll_20s_linear_infinite]">
            {[...livePrices, ...livePrices].map((item, i) => (
              <div key={i} className="flex-shrink-0 flex items-center gap-3 px-5 py-3 rounded-xl bg-white/[0.03] border border-white/[0.06]">
                <span className="text-sm font-medium text-white">{item.name}</span>
                <span className="text-sm font-mono text-white/70">${item.price}</span>
                <span className={`text-xs font-medium flex items-center gap-1 ${item.up ? 'text-green-400' : 'text-red-400'}`}>
                  {item.up ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                  {item.change}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          {markets.map((market, i) => (
            <motion.div
              key={market.name}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="group bg-white/[0.03] border border-white/[0.06] rounded-2xl p-6 hover:border-primary/30 hover:bg-white/[0.05] transition-all duration-300 cursor-pointer"
            >
              <span className="text-3xl mb-4 block">{market.icon}</span>
              <h3 className="text-lg font-display font-semibold text-white mb-2">{market.name}</h3>
              <p className="text-xs text-white/40 mb-4">{market.description}</p>
              <div className="flex flex-wrap gap-1.5">
                {market.pairs.map(pair => (
                  <span key={pair} className="text-[10px] px-2 py-1 rounded-md bg-white/[0.05] text-white/50">{pair}</span>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}