import React from 'react';
import Navbar from '../components/landing/Navbar';
import HeroSection from '../components/landing/HeroSection';
import MarketOverview from '../components/landing/MarketOverview';
import WhyBearfund from '../components/landing/WhyBearfund';
import FeaturedTraders from '../components/landing/FeaturedTraders';
import Testimonials from '../components/landing/Testimonials';
import FAQ from '../components/landing/FAQ';
import Footer from '../components/landing/Footer';

export default function Home() {
  return (
    <div className="dark bg-navy-dark min-h-screen">
      <Navbar />
      <HeroSection />
      <MarketOverview />
      <WhyBearfund />
      <FeaturedTraders />
      <Testimonials />
      <FAQ />
      <Footer />
    </div>
  );
}