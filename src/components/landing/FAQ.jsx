import React from 'react';
import { motion } from 'framer-motion';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

const faqs = [
  { q: 'what is bearfund?', a: 'bearfund is a next-generation online brokerage platform that allows you to trade forex, crypto, stocks, commodities, and indices. our ai-powered copy trading system lets you replicate the strategies of professional traders automatically.' },
  { q: 'how does copy trading work?', a: 'simply browse our marketplace of verified professional traders, select one based on their performance metrics, choose your investment amount and leverage, and confirm. our system will automatically mirror their trades in your portfolio.' },
  { q: 'what cryptocurrencies can i deposit?', a: 'we accept bitcoin, ethereum, usdt (trc20 & erc20), bnb, solana, xrp, dogecoin, litecoin, tron, and polygon. all deposits are processed securely with blockchain verification.' },
  { q: 'is my money safe?', a: 'absolutely. we use bank-grade encryption, cold storage for crypto assets, multi-signature wallets, and two-factor authentication. your funds are segregated and protected at all times.' },
  { q: 'what leverage options are available?', a: 'bearfund offers flexible leverage from 1:50 up to 1:1000, depending on the asset class and your risk tolerance. higher leverage amplifies both potential profits and losses.' },
  { q: 'how do withdrawals work?', a: 'you can request a withdrawal at any time by selecting your preferred cryptocurrency and entering your wallet address. withdrawals are reviewed and processed within 24 hours by our team.' },
  { q: 'do i need trading experience?', a: 'not at all! bearfund is designed for both beginners and experienced traders. our copy trading feature allows beginners to profit by following expert traders, while advanced tools cater to seasoned professionals.' },
];

export default function FAQ() {
  return (
    <section id="faq" className="py-24 bg-navy-dark relative">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
          className="text-center mb-16">
          <h2 className="text-3xl lg:text-5xl font-display font-bold text-white mb-4">frequently asked questions</h2>
          <p className="text-white/40 text-lg">everything you need to know about bearfund</p>
        </motion.div>

        <Accordion type="single" collapsible className="space-y-3">
          {faqs.map((faq, i) => (
            <AccordionItem key={i} value={`item-${i}`} className="bg-white/[0.03] border border-white/[0.06] rounded-xl px-6 data-[state=open]:border-primary/20">
              <AccordionTrigger className="text-sm font-medium text-white hover:text-primary py-5 hover:no-underline">
                {faq.q}
              </AccordionTrigger>
              <AccordionContent className="text-sm text-white/50 pb-5 leading-relaxed">
                {faq.a}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}