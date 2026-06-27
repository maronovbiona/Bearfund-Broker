import React from "react";
import { Link } from "react-router-dom";
import { TrendingUp } from "lucide-react";

export default function AuthLayout({ icon: Icon, title, subtitle, footer, children }) {
  return (
    <div className="dark min-h-screen flex items-center justify-center bg-navy-dark px-4 relative overflow-hidden">
      {/* Background accents */}
      <div className="absolute top-1/4 right-1/4 w-96 h-96 bg-primary/5 rounded-full blur-3xl" />
      <div className="absolute bottom-1/3 left-1/3 w-80 h-80 bg-primary/3 rounded-full blur-3xl" />

      <div className="relative w-full max-w-md z-10">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 mb-6">
            <div className="w-9 h-9 rounded-lg bg-primary flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="text-xl font-display font-bold text-white tracking-tight">bearfund</span>
          </Link>
          <h1 className="text-2xl font-display font-bold tracking-tight text-white">{title}</h1>
          {subtitle && <p className="text-white/40 mt-2 text-sm">{subtitle}</p>}
        </div>
        <div className="bg-white/[0.03] backdrop-blur-sm rounded-2xl border border-white/[0.06] p-8">
          {children}
        </div>
        {footer && (
          <p className="text-center text-sm text-white/40 mt-6">{footer}</p>
        )}
      </div>
    </div>
  );
}