"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Navigation, Pagination } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faTruck,
  faShieldHalved,
  faRotateLeft,
  faHeadset,
  faArrowRight,
  faChevronLeft,
  faChevronRight,
  faEnvelope,
  faCheck,
  faPaperPlane,
  faMobileScreen,
} from "@fortawesome/free-solid-svg-icons";
import { faApple, faGooglePlay } from "@fortawesome/free-brands-svg-icons";
import { getCategories, getProducts } from "@/lib/api";
import { ProductCard } from "@/components/ProductCard";
import type { Category, Product } from "@/types/api";

const HERO_SLIDES = [
  {
    title: "Fresh Products Delivered\nto your Door",
    subtitle: "Get 20% off your first order",
    primaryCta: { label: "Shop Now", href: "/products" },
    secondaryCta: { label: "View Deals", href: "/search?sort=-priceAfterDiscount" },
    gradient: "from-[#16a34a]/90 via-[#15803d]/85 to-[#00bc7d]/80",
  },
  {
    title: "Premium Fashion &\nEveryday Essentials",
    subtitle: "Discover top global brands at unbeatable prices",
    primaryCta: { label: "Explore Brands", href: "/brands" },
    secondaryCta: { label: "Browse Categories", href: "/categories" },
    gradient: "from-[#007a55]/90 via-[#16a34a]/85 to-[#22c55e]/80",
  },
  {
    title: "Fast Same-Day Delivery\nAcross Egypt",
    subtitle: "Free shipping on all orders over 500 EGP",
    primaryCta: { label: "Start Shopping", href: "/products" },
    secondaryCta: { label: "View Orders", href: "/orders" },
    gradient: "from-[#15803d]/90 via-[#16a34a]/85 to-[#009966]/80",
  },
];

export default function HomePage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [newsletterEmail, setNewsletterEmail] = useState("");

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const [catRes, prodRes] = await Promise.all([
          getCategories(),
          getProducts({ limit: 40 }),
        ]);
        if (!active) return;
        setCategories(catRes.data || []);
        setProducts(prodRes.data || []);
      } catch {
        // Handled cleanly with empty fallback state
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  function handleNewsletter(e: React.FormEvent) {
    e.preventDefault();
    if (!newsletterEmail.trim() || !newsletterEmail.includes("@")) {
      toast.error("Please enter a valid email address.");
      return;
    }
    toast.success("Subscribed! Check your inbox for exclusive FreshCart offers.");
    setNewsletterEmail("");
  }

  return (
    <div className="bg-white">
      {/* Hero Slider */}
      <section className="relative overflow-hidden">
        <Swiper
          modules={[Navigation, Pagination, Autoplay]}
          navigation={{
            prevEl: ".hero-prev-btn",
            nextEl: ".hero-next-btn",
          }}
          pagination={{ clickable: true }}
          autoplay={{ delay: 5000, disableOnInteraction: false }}
          loop
          className="fresh-hero-swiper h-[400px]"
        >
          {HERO_SLIDES.map((slide, idx) => (
            <SwiperSlide key={idx}>
              <div
                className={`relative w-full h-[400px] bg-gradient-to-r ${slide.gradient} flex items-center`}
              >
                {/* Decorative translucent circles & subtle cart background pattern */}
                <div className="absolute right-0 top-0 bottom-0 w-1/2 opacity-15 pointer-events-none overflow-hidden hidden md:block">
                  <img
                    src="/images/login-cart.png"
                    alt=""
                    className="w-full h-full object-cover mix-blend-overlay"
                  />
                </div>
                <div className="absolute -left-24 -top-24 size-72 rounded-full bg-white/10 pointer-events-none" />
                <div className="absolute right-20 -bottom-24 size-80 rounded-full bg-white/10 pointer-events-none" />

                <div className="container-fresh relative z-10 w-full">
                  <div className="max-w-xl text-white space-y-4">
                    <h1 className="text-3xl md:text-5xl font-bold leading-tight whitespace-pre-line">
                      {slide.title}
                    </h1>
                    <p className="text-base md:text-lg text-white/90 font-medium">
                      {slide.subtitle}
                    </p>
                    <div className="flex flex-wrap items-center gap-3 pt-2">
                      <Link
                        href={slide.primaryCta.href}
                        className="bg-white text-primary-600 hover:bg-gray-50 font-semibold px-6 py-3 rounded-lg shadow-sm transition-colors"
                      >
                        {slide.primaryCta.label}
                      </Link>
                      <Link
                        href={slide.secondaryCta.href}
                        className="border-2 border-white/60 text-white hover:bg-white/15 font-semibold px-6 py-2.5 rounded-lg transition-colors"
                      >
                        {slide.secondaryCta.label}
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </SwiperSlide>
          ))}
        </Swiper>

        <button
          type="button"
          aria-label="Previous slide"
          className="hero-prev-btn hidden sm:flex absolute left-4 top-1/2 -translate-y-1/2 z-20 size-11 rounded-full bg-white/90 hover:bg-white text-primary-600 shadow-md items-center justify-center transition-colors cursor-pointer"
        >
          <FontAwesomeIcon icon={faChevronLeft} className="w-4 h-4" />
        </button>
        <button
          type="button"
          aria-label="Next slide"
          className="hero-next-btn hidden sm:flex absolute right-4 top-1/2 -translate-y-1/2 z-20 size-11 rounded-full bg-white/90 hover:bg-white text-primary-600 shadow-md items-center justify-center transition-colors cursor-pointer"
        >
          <FontAwesomeIcon icon={faChevronRight} className="w-4 h-4" />
        </button>
      </section>

      {/* Top 4 Feature Cards */}
      <section className="py-8 bg-gray-50/40 border-b border-gray-100">
        <div className="container-fresh">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                icon: faTruck,
                title: "Free Shipping",
                desc: "On orders over 500 EGP",
                bg: "bg-blue-50",
                color: "text-[#2b7fff]",
              },
              {
                icon: faShieldHalved,
                title: "Secure Payment",
                desc: "100% secure transactions",
                bg: "bg-emerald-50",
                color: "text-[#00bc7d]",
              },
              {
                icon: faRotateLeft,
                title: "Easy Returns",
                desc: "14-day return policy",
                bg: "bg-orange-50",
                color: "text-[#ff6900]",
              },
              {
                icon: faHeadset,
                title: "24/7 Support",
                desc: "Dedicated support team",
                bg: "bg-purple-50",
                color: "text-[#ad46ff]",
              },
            ].map((item) => (
              <div
                key={item.title}
                className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 flex items-center gap-4"
              >
                <div
                  className={`size-12 rounded-xl ${item.bg} ${item.color} flex items-center justify-center shrink-0`}
                >
                  <FontAwesomeIcon icon={item.icon} className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-semibold text-sm text-[#101828]">{item.title}</h3>
                  <p className="text-xs text-gray-500">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Shop By Category */}
      <section className="py-10">
        <div className="container-fresh">
          <div className="flex items-center justify-between gap-4 mb-6">
            <div className="flex items-center gap-3">
              <span className="w-1.5 h-8 rounded-full bg-primary-600" />
              <h2 className="text-2xl md:text-3xl font-bold text-[#101828]">
                Shop By <span className="text-primary-600">Category</span>
              </h2>
            </div>

            <Link
              href="/categories"
              className="inline-flex items-center gap-2 text-primary-600 hover:text-primary-700 font-semibold text-sm md:text-base transition-colors"
            >
              <span>View All Categories</span>
              <FontAwesomeIcon icon={faArrowRight} className="w-4 h-4" />
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
              {Array.from({ length: 10 }).map((_, i) => (
                <div
                  key={i}
                  className="h-[148px] rounded-xl bg-gray-100 animate-pulse"
                />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
              {categories.map((cat) => (
                <Link
                  key={cat._id}
                  href={`/categories/${cat._id}`}
                  className="bg-white rounded-xl border border-gray-100 shadow-sm hover:shadow-md hover:border-primary-200 p-4 flex flex-col items-center justify-center gap-3 transition-all group"
                >
                  <div className="size-20 rounded-full overflow-hidden bg-gray-50 border border-gray-100 flex items-center justify-center">
                    <img
                      src={cat.image}
                      alt={cat.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  <h3 className="font-medium text-sm text-[#101828] group-hover:text-primary-600 text-center transition-colors">
                    {cat.name}
                  </h3>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Dual Promo Banners */}
      <section className="py-4">
        <div className="container-fresh">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Deal of the Day */}
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#00bc7d] via-[#16a34a] to-[#007a55] p-8 text-white min-h-[300px] flex flex-col justify-between">
              <div className="absolute -right-20 -top-20 size-44 rounded-full bg-white/10 pointer-events-none" />
              <div className="absolute -left-16 -bottom-16 size-32 rounded-full bg-white/10 pointer-events-none" />

              <div className="relative space-y-3">
                <span className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-semibold">
                  <span>🔥</span>
                  <span>Deal of the Day</span>
                </span>
                <h3 className="text-2xl md:text-3xl font-bold">Fresh Organic Fruits</h3>
                <p className="text-white/90 text-sm md:text-base">
                  Get up to 40% off on selected organic fruits
                </p>
                <div className="flex items-baseline gap-3 pt-1">
                  <span className="text-3xl font-bold">40% OFF</span>
                  <span className="text-sm text-white/85">Use code: ORGANIC40</span>
                </div>
              </div>

              <div className="relative pt-6">
                <Link
                  href="/products"
                  className="inline-flex items-center gap-2 bg-white text-primary-600 hover:bg-gray-50 font-semibold px-6 py-3 rounded-full shadow-sm transition-colors"
                >
                  <span>Shop Now</span>
                  <FontAwesomeIcon icon={faArrowRight} className="w-4 h-4" />
                </Link>
              </div>
            </div>

            {/* New Arrivals */}
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#ff8904] via-[#ff6900] to-[#ff2056] p-8 text-white min-h-[300px] flex flex-col justify-between">
              <div className="absolute -right-20 -top-20 size-44 rounded-full bg-white/10 pointer-events-none" />
              <div className="absolute -left-16 -bottom-16 size-32 rounded-full bg-white/10 pointer-events-none" />

              <div className="relative space-y-3">
                <span className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-semibold">
                  <span>✨</span>
                  <span>New Arrivals</span>
                </span>
                <h3 className="text-2xl md:text-3xl font-bold">Exotic Vegetables</h3>
                <p className="text-white/90 text-sm md:text-base">
                  Discover our latest collection of premium vegetables
                </p>
                <div className="flex items-baseline gap-3 pt-1">
                  <span className="text-3xl font-bold">25% OFF</span>
                  <span className="text-sm text-white/85">Use code: FRESH25</span>
                </div>
              </div>

              <div className="relative pt-6">
                <Link
                  href="/products"
                  className="inline-flex items-center gap-2 bg-white text-[#ff6900] hover:bg-gray-50 font-semibold px-6 py-3 rounded-full shadow-sm transition-colors"
                >
                  <span>Explore Now</span>
                  <FontAwesomeIcon icon={faArrowRight} className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-12">
        <div className="container-fresh">
          <div className="flex items-center justify-between gap-4 mb-8">
            <div className="flex items-center gap-3">
              <span className="w-1.5 h-8 rounded-full bg-primary-600" />
              <h2 className="text-2xl md:text-3xl font-bold text-[#101828]">
                Featured <span className="text-primary-600">Products</span>
              </h2>
            </div>

            <Link
              href="/products"
              className="inline-flex items-center gap-2 text-primary-600 hover:text-primary-700 font-semibold text-sm md:text-base"
            >
              <span>View All</span>
              <FontAwesomeIcon icon={faArrowRight} className="w-4 h-4" />
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
              {Array.from({ length: 10 }).map((_, i) => (
                <div
                  key={i}
                  className="h-[394px] rounded-xl bg-gray-100 animate-pulse"
                />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
              {products.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Newsletter & Mobile App Banner */}
      <section className="py-16">
        <div className="container-fresh">
          <div className="relative overflow-hidden rounded-3xl border border-primary-100 bg-gradient-to-br from-primary-50 via-white to-[#d0fae5]/40 p-8 md:p-14">
            <div className="absolute -right-24 -top-24 size-80 rounded-full bg-primary-100/40 pointer-events-none" />
            <div className="absolute -left-16 -bottom-16 size-64 rounded-full bg-[#a4f4cf]/25 pointer-events-none" />

            <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              {/* Newsletter Left */}
              <div className="lg:col-span-7 space-y-6">
                <div className="flex items-center gap-4">
                  <div className="size-14 rounded-2xl bg-primary-600 text-white flex items-center justify-center shadow-lg shadow-primary-600/20 shrink-0">
                    <FontAwesomeIcon icon={faEnvelope} className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold uppercase tracking-wider text-primary-600">
                      Newsletter
                    </h3>
                    <p className="text-xs text-gray-500">50,000+ subscribers</p>
                  </div>
                </div>

                <div>
                  <h2 className="text-3xl md:text-4xl font-bold text-[#101828] leading-tight">
                    Get the Freshest Updates{" "}
                    <span className="text-primary-600">Delivered Free</span>
                  </h2>
                  <p className="text-gray-500 text-base md:text-lg mt-2">
                    Weekly recipes, seasonal offers &amp; exclusive member perks.
                  </p>
                </div>

                <div className="flex flex-wrap gap-3">
                  {["Fresh Picks Weekly", "Free Delivery Codes", "Members-Only Deals"].map(
                    (perk) => (
                      <div
                        key={perk}
                        className="inline-flex items-center gap-2.5 bg-white border border-gray-100 rounded-full px-4 py-2.5 shadow-sm text-sm font-medium text-gray-700"
                      >
                        <span className="size-6 rounded-full bg-primary-100 text-primary-600 flex items-center justify-center">
                          <FontAwesomeIcon icon={faCheck} className="w-3 h-3" />
                        </span>
                        <span>{perk}</span>
                      </div>
                    )
                  )}
                </div>

                <form onSubmit={handleNewsletter} className="space-y-2 pt-2">
                  <div className="flex flex-col sm:flex-row gap-3">
                    <input
                      type="email"
                      value={newsletterEmail}
                      onChange={(e) => setNewsletterEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="flex-1 rounded-2xl border border-gray-200 bg-white px-5 py-4 text-base text-gray-800 placeholder:text-gray-400 focus:outline-none focus:border-primary-600 shadow-sm"
                    />
                    <button
                      type="submit"
                      className="inline-flex items-center justify-center gap-2.5 bg-primary-600 hover:bg-primary-700 text-white font-semibold px-8 py-4 rounded-2xl shadow-lg shadow-primary-600/20 transition-colors cursor-pointer"
                    >
                      <span>Subscribe</span>
                      <FontAwesomeIcon icon={faPaperPlane} className="w-4 h-4" />
                    </button>
                  </div>
                  <p className="text-xs text-gray-500 pl-1">
                    ✨ Unsubscribe anytime. No spam, ever.
                  </p>
                </form>
              </div>

              {/* Mobile App Dark Card Right */}
              <div className="lg:col-span-5">
                <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#101828] to-[#1e2939] text-white p-8 space-y-5 shadow-xl">
                  <div className="inline-flex items-center gap-2 bg-white/10 border border-white/10 px-3 py-1.5 rounded-full text-xs font-semibold text-primary-400">
                    <FontAwesomeIcon icon={faMobileScreen} className="w-3.5 h-3.5" />
                    <span>MOBILE APP</span>
                  </div>

                  <div>
                    <h3 className="text-2xl font-bold">Shop Faster on Our App</h3>
                    <p className="text-gray-400 text-sm mt-2">
                      Get app-exclusive deals &amp; 15% off your first order.
                    </p>
                  </div>

                  <div className="space-y-3">
                    <a
                      href="#footer"
                      className="flex items-center gap-3.5 bg-white/10 hover:bg-white/15 border border-white/10 rounded-xl px-4 py-3 transition-colors"
                    >
                      <FontAwesomeIcon icon={faApple} className="w-6 h-6" />
                      <div>
                        <div className="text-[11px] text-gray-400">Download on</div>
                        <div className="text-sm font-semibold">App Store</div>
                      </div>
                    </a>
                    <a
                      href="#footer"
                      className="flex items-center gap-3.5 bg-white/10 hover:bg-white/15 border border-white/10 rounded-xl px-4 py-3 transition-colors"
                    >
                      <FontAwesomeIcon icon={faGooglePlay} className="w-5 h-5" />
                      <div>
                        <div className="text-[11px] text-gray-400">Get it on</div>
                        <div className="text-sm font-semibold">Google Play</div>
                      </div>
                    </a>
                  </div>

                  <div className="flex items-center gap-2 text-sm pt-1">
                    <span className="text-[#fdc700]">★★★★★</span>
                    <span className="text-gray-400">4.9 • 100K+ downloads</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
