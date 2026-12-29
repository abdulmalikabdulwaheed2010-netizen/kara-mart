import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ShieldCheck, Truck } from 'lucide-react';

function Hero() {
  return (
    <>
      <section className="hero">
        <div className="hero-content">
          <span className="hero-label">YOUR EVERYDAY SHOPPING DESTINATION</span>
          <h1>Shop Smarter.<br /><span>Live Better.</span></h1>
          <p>
            Discover amazing products at unbeatable prices.
            Shop your favourites and enjoy convenient delivery
            across Nigeria.
          </p>
          <Link to="/shop" className="primary-button">
            Shop Now <ArrowRight size={18} />
          </Link>
        </div>

        <div className="hero-image">
          <img
            src="https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=900"
            alt="Premium wireless headphones"
          />
          <div className="hero-floating-card">
            <strong>Great deals</strong>
            <span>Everyday shopping made easy</span>
          </div>
        </div>
      </section>

      <section className="benefits">
        <div className="benefit">
          <Truck size={25} />
          <div><strong>Fast Delivery</strong><span>Convenient delivery</span></div>
        </div>
        <div className="benefit">
          <ShieldCheck size={25} />
          <div><strong>Secure Payments</strong><span>Safe checkout experience</span></div>
        </div>
        <div className="benefit">
          <span className="benefit-icon">24/7</span>
          <div><strong>Customer Support</strong><span>We're here to help</span></div>
        </div>
        <div className="benefit">
          <ShieldCheck size={25} />
          <div><strong>Quality Products</strong><span>Shop with confidence</span></div>
        </div>
      </section>
    </>
  );
}

export default Hero;