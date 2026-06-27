import React from 'react';
import { Link } from 'react-router-dom';
import { TrendingUp } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-navy-dark border-t border-white/[0.06]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-12">
          <div>
            <Link to="/" className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
                <TrendingUp className="w-4 h-4 text-primary-foreground" />
              </div>
              <span className="text-lg font-display font-bold text-white">bearfund</span>
            </Link>
            <p className="text-sm text-white/40 leading-relaxed">next-generation brokerage platform with ai-powered copy trading.</p>
          </div>
          
          <div>
            <h4 className="text-sm font-semibold text-white mb-4">platform</h4>
            <div className="space-y-3">
              <a href="#markets" className="block text-sm text-white/40 hover:text-primary transition-colors">markets</a>
              <a href="#traders" className="block text-sm text-white/40 hover:text-primary transition-colors">traders</a>
              <Link to="/register" className="block text-sm text-white/40 hover:text-primary transition-colors">copy trading</Link>
              <Link to="/register" className="block text-sm text-white/40 hover:text-primary transition-colors">trading terminal</Link>
            </div>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-white mb-4">company</h4>
            <div className="space-y-3">
              <a href="#" className="block text-sm text-white/40 hover:text-primary transition-colors">about us</a>
              <a href="#" className="block text-sm text-white/40 hover:text-primary transition-colors">careers</a>
              <a href="#" className="block text-sm text-white/40 hover:text-primary transition-colors">press</a>
              <a href="#" className="block text-sm text-white/40 hover:text-primary transition-colors">contact</a>
            </div>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-white mb-4">legal</h4>
            <div className="space-y-3">
              <a href="#" className="block text-sm text-white/40 hover:text-primary transition-colors">privacy policy</a>
              <a href="#" className="block text-sm text-white/40 hover:text-primary transition-colors">terms of service</a>
              <a href="#" className="block text-sm text-white/40 hover:text-primary transition-colors">risk disclosure</a>
              <a href="#" className="block text-sm text-white/40 hover:text-primary transition-colors">aml policy</a>
            </div>
          </div>
        </div>

        <div className="border-t border-white/[0.06] pt-8">
          <p className="text-xs text-white/30 leading-relaxed mb-4">
            trading leveraged financial products carries risk. past performance does not guarantee future results. users should carefully consider their investment objectives and risk tolerance before participating in financial markets.
          </p>
          <p className="text-xs text-white/20">© {new Date().getFullYear()} bearfund. all rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}