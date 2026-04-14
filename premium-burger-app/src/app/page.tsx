"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence, useScroll, useTransform, useSpring, useMotionValue } from "framer-motion";

// --- Types ---
interface MenuItem {
  id: number;
  name: string;
  price: number;
  desc: string;
  image: string;
  category: "Burgers" | "Sides" | "Drinks";
  tag?: string;
}

interface CartItem extends MenuItem {
  quantity: number;
}

// --- Data ---
const MENU_ITEMS: MenuItem[] = [
  {
    id: 1,
    name: "The Whopper",
    price: 199,
    desc: "The legendary flame-grilled beef burger with 100% real beef and fresh toppings.",
    image: "/whopper_card_image_1776173921113.png",
    category: "Burgers",
    tag: "BEST SELLER"
  },
  {
    id: 2,
    name: "Crispy Chicken",
    price: 149,
    desc: "Tender, hand-breaded chicken fillet with a secret spicy seasoning.",
    image: "/chicken_burger_card_image_1776173989201.png",
    category: "Burgers",
    tag: "POPULAR"
  },
  {
    id: 3,
    name: "Flame Veggie",
    price: 129,
    desc: "Our signature plant-based patty, smoke-grilled to a savory finish.",
    image: "/premium_3d_burger_hero_1776173834186.png", // Using hero image as a placeholder for variety
    category: "Burgers"
  },
  {
    id: 4,
    name: "Peri Peri Fries",
    price: 99,
    desc: "Large fries tossed in our signature Peri-Peri flame spice mix.",
    image: "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?q=80&w=1000&auto=format&fit=crop",
    category: "Sides"
  },
  {
    id: 5,
    name: "Coca Cola Zero",
    price: 49,
    desc: "Ice cold refreshing cola with zero calories.",
    image: "https://images.unsplash.com/photo-1622483767028-3f66f32aef97?q=80&w=1000&auto=format&fit=crop",
    category: "Drinks"
  }
];

// --- Components ---

const TiltCard = ({ item, onAdd }: { item: MenuItem; onAdd: (item: MenuItem) => void }) => {
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const rotateX = useTransform(y, [-100, 100], [30, -30]);
  const rotateY = useTransform(x, [-100, 100], [-30, 30]);

  const springConfig = { damping: 20, stiffness: 300 };
  const springRotateX = useSpring(rotateX, springConfig);
  const springRotateY = useSpring(rotateY, springConfig);

  function handleMouse(event: React.MouseEvent<HTMLDivElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    x.set(event.clientX - centerX);
    y.set(event.clientY - centerY);
  }

  function handleMouseLeave() {
    x.set(0);
    y.set(0);
  }

  return (
    <motion.div
      style={{
        perspective: 1000,
      }}
      className="relative group"
      initial={{ opacity: 0, y: 50 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
    >
      <motion.div
        style={{
          rotateX: springRotateX,
          rotateY: springRotateY,
        }}
        onMouseMove={handleMouse}
        onMouseLeave={handleMouseLeave}
        className="bg-zinc-900 border border-white/5 p-8 rounded-[2.5rem] relative overflow-hidden transition-colors hover:border-red-600/30"
      >
        <div className="absolute top-0 right-0 p-6 z-10">
          {item.tag && (
            <motion.div 
              className="bg-red-600 text-white text-[10px] font-black px-3 py-1 rounded-full shadow-lg shadow-red-600/40"
              animate={{ scale: [1, 1.1, 1] }}
              transition={{ repeat: Infinity, duration: 2 }}
            >
              {item.tag}
            </motion.div>
          )}
        </div>

        {/* 3D Floating Image Effect */}
        <div className="relative h-48 mb-8 flex items-center justify-center">
          <motion.div
            className="absolute inset-0 bg-red-600/10 blur-3xl rounded-full"
            animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.5, 0.3] }}
            transition={{ duration: 4, repeat: Infinity }}
          />
          <motion.img
            src={item.image}
            alt={item.name}
            className="h-full object-contain relative z-10 drop-shadow-[0_20px_40px_rgba(0,0,0,0.5)]"
            style={{
              translateZ: 50,
            }}
            whileHover={{ scale: 1.1, rotate: 5 }}
          />
        </div>

        <h3 className="text-2xl font-black mb-4 group-hover:text-yellow-400 transition-colors uppercase italic leading-none">{item.name}</h3>
        <p className="text-gray-400 text-sm mb-8 leading-relaxed font-medium line-clamp-2">{item.desc}</p>
        
        <div className="flex justify-between items-center pt-6 border-t border-white/5">
          <span className="text-3xl font-black text-white tracking-tighter">₹{item.price}</span>
          <motion.button 
            onClick={() => onAdd(item)}
            className="bg-white text-black font-black italic uppercase px-6 py-3 rounded-2xl hover:bg-yellow-400 transition-all active:scale-95 flex items-center gap-2"
            whileHover={{ scale: 1.05 }}
          >
            Add +
          </motion.button>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default function BurgerApp() {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState<MenuItem["category"]>("Burgers");

  const heroRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"]
  });

  const heroY = useTransform(scrollYProgress, [0, 1], [0, 200]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.8], [1, 0]);

  const addToCart = (item: MenuItem) => {
    setCart(prev => {
      const existing = prev.find(i => i.id === item.id);
      if (existing) {
        return prev.map(i => i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i);
      }
      return [...prev, { ...item, quantity: 1 }];
    });
  };

  const removeFromCart = (id: number) => {
    setCart(prev => prev.filter(item => item.id !== id));
  };

  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <div className="bg-black text-white min-h-screen selection:bg-red-600 selection:text-white">
      {/* 🛑 CUSTOM CURSOR (Optional subtle effect) */}
      <motion.div 
        className="fixed w-8 h-8 rounded-full border border-red-600/50 pointer-events-none z-[999] hidden lg:block"
        animate={{ 
          x: useMotionValue(0), // Would usually use a hook but keeping it simple for now
          y: useMotionValue(0),
        }}
      />

      {/* 🔥 NAVBAR */}
      <nav className="flex justify-between items-center px-6 py-6 bg-black/50 backdrop-blur-xl sticky top-0 z-50 border-b border-white/5">
        <motion.div 
          className="flex items-center gap-2"
          whileHover={{ scale: 1.05 }}
        >
          <span className="text-3xl">🍔</span>
          <h1 className="text-2xl font-black italic tracking-tighter uppercase select-none cursor-pointer">
            Burger <span className="text-red-600">King</span>
          </h1>
        </motion.div>

        <div className="flex items-center gap-6">
          <motion.button 
            className="relative p-2"
            onClick={() => setIsCartOpen(!isCartOpen)}
            whileHover={{ scale: 1.1 }}
          >
            <span className="text-2xl">🛒</span>
            {totalItems > 0 && (
              <motion.span 
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="absolute -top-1 -right-1 bg-red-600 text-[10px] font-black w-5 h-5 flex items-center justify-center rounded-full"
              >
                {totalItems}
              </motion.span>
            )}
          </motion.button>
          <button className="hidden md:block bg-yellow-400 text-black font-black italic uppercase px-8 py-3 rounded-full hover:bg-white transition-all hover:shadow-[0_0_20px_rgba(255,255,255,0.3)]">
            Log In
          </button>
        </div>
      </nav>

      {/* 🔥 HERO SECTION */}
      <section ref={heroRef} className="relative h-[90vh] flex items-center justify-center overflow-hidden px-6">
        <motion.div 
          style={{ y: heroY, opacity: heroOpacity }}
          className="relative z-10 text-center max-w-5xl"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
          >
            <h1 className="text-[12vw] md:text-[8rem] font-black italic uppercase italic leading-none tracking-tighter">
              Flame <br /> <span className="text-red-600 drop-shadow-[0_0_50px_rgba(220,38,38,0.5)] text-stroke">Grilled</span>
            </h1>
            <p className="mt-8 text-xl md:text-3xl text-gray-400 font-bold uppercase tracking-widest">The King of Burgers</p>
          </motion.div>

          <motion.div 
            className="mt-12 flex flex-wrap justify-center gap-6"
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
          >
            <button className="bg-red-600 text-white font-black italic uppercase px-12 py-5 rounded-2xl text-xl hover:bg-red-700 transition-all shadow-2xl shadow-red-600/20 active:scale-95">
              Order Now
            </button>
            <button className="bg-white/5 backdrop-blur-md border border-white/10 text-white font-black italic uppercase px-12 py-5 rounded-2xl text-xl hover:bg-white/10 transition-all">
              Menu
            </button>
          </motion.div>
        </motion.div>

        {/* 3D Floating Burger Main Image */}
        <motion.div 
          className="absolute right-0 top-1/2 -translate-y-1/2 w-full max-w-2xl opacity-40 md:opacity-100 pointer-events-none"
          initial={{ x: 200, opacity: 0, rotate: 20 }}
          animate={{ x: 100, opacity: 1, rotate: -5 }}
          transition={{ duration: 1.5, ease: "easeOut" }}
        >
          <motion.img 
            src="/premium_3d_burger_hero_1776173834186.png"
            className="w-full drop-shadow-[0_50px_100px_rgba(0,0,0,0.8)]"
            animate={{ 
              y: [0, -40, 0],
              rotate: [-5, 0, -5]
            }}
            transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
          />
        </motion.div>
        
        {/* Animated Background Blobs */}
        <div className="absolute top-0 left-0 w-full h-full pointer-events-none">
          <motion.div 
            className="absolute top-1/4 -left-20 w-96 h-96 bg-red-600/20 rounded-full blur-[120px]"
            animate={{ scale: [1, 1.5, 1], x: [0, 50, 0] }}
            transition={{ duration: 8, repeat: Infinity }}
          />
          <motion.div 
            className="absolute bottom-1/4 -right-20 w-96 h-96 bg-yellow-400/10 rounded-full blur-[120px]"
            animate={{ scale: [1, 1.2, 1], y: [0, 50, 0] }}
            transition={{ duration: 10, repeat: Infinity }}
          />
        </div>
      </section>

      {/* 🍔 MENU SECTION */}
      <section className="py-32 px-6 max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-20 gap-8">
          <div>
            <motion.p 
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              className="text-red-500 font-black tracking-[0.3em] uppercase text-sm mb-4"
            >
              Taste the Fire
            </motion.p>
            <motion.h2 
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              className="text-6xl md:text-8xl font-black italic uppercase tracking-tighter"
            >
              King's <span className="text-stroke-white text-transparent">Menu</span>
            </motion.h2>
          </div>

          <div className="flex gap-4 overflow-x-auto pb-4 no-scrollbar">
            {["Burgers", "Sides", "Drinks"].map((cat) => (
              <motion.button
                key={cat}
                onClick={() => setActiveCategory(cat as any)}
                className={`px-8 py-3 rounded-2xl font-black italic uppercase transition-all whitespace-nowrap border-2 ${
                  activeCategory === cat 
                    ? "bg-red-600 border-red-600 text-white shadow-lg shadow-red-600/30" 
                    : "bg-transparent border-white/10 text-gray-500 hover:border-white/20"
                }`}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                {cat}
              </motion.button>
            ))}
          </div>
        </div>

        <motion.div 
          layout
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10"
        >
          <AnimatePresence mode="popLayout">
            {MENU_ITEMS.filter(item => item.category === activeCategory).map((item) => (
              <TiltCard key={item.id} item={item} onAdd={addToCart} />
            ))}
          </AnimatePresence>
        </motion.div>
      </section>

      {/* 🌪️ INTERACTIVE SCROLL CTA */}
      <section className="py-20 bg-zinc-950 overflow-hidden relative">
        <div className="flex whitespace-nowrap">
          <motion.div 
            className="flex gap-20 text-[10rem] font-black italic uppercase opacity-5 select-none"
            animate={{ x: [0, -1000] }}
            transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
          >
            <span>Flame Grilled</span>
            <span>Flame Grilled</span>
            <span>Flame Grilled</span>
            <span>Flame Grilled</span>
          </motion.div>
        </div>
      </section>

      {/* ⚡ OFFERS (3D Styled) */}
      <section className="p-6 md:p-20">
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          whileInView={{ opacity: 1, scale: 1 }}
          className="bg-gradient-to-br from-red-600 to-red-800 rounded-[3rem] p-12 md:p-24 text-center relative overflow-hidden group shadow-[0_50px_100px_rgba(220,38,38,0.2)]"
        >
          <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-10"></div>
          
          <motion.div 
            className="relative z-10"
            animate={{ y: [0, -10, 0] }}
            transition={{ duration: 4, repeat: Infinity }}
          >
            <h2 className="text-6xl md:text-9xl font-black italic uppercase mb-8 leading-none">Midnight <br/> Specials</h2>
            <div className="inline-block bg-white text-red-600 px-10 py-4 rounded-full font-black text-3xl uppercase italic mb-12 shadow-2xl">
              50% OFF
            </div>
            <p className="text-white font-bold text-xl uppercase tracking-widest mb-12 max-w-2xl mx-auto opacity-80">
              Only on the Burger King App. Grab yours before the sun rises.
            </p>
            <button className="bg-black text-white font-black italic uppercase px-12 py-5 rounded-3xl text-xl hover:bg-zinc-900 transition-all hover:scale-105 active:scale-95 shadow-2xl">
              Get Offer Now
            </button>
          </motion.div>

          <motion.div 
            className="absolute top-1/2 -right-40 -translate-y-1/2 text-[30rem] font-black opacity-10 italic pointer-events-none group-hover:right-0 transition-all duration-1000"
          >
            KING
          </motion.div>
        </motion.div>
      </section>

      {/* 📱 APP DOWNLOAD SECTION */}
      <section className="py-32 px-6 max-w-6xl mx-auto flex flex-col md:flex-row items-center gap-20">
        <motion.div 
          initial={{ opacity: 0, x: -50 }}
          whileInView={{ opacity: 1, x: 0 }}
          className="flex-1"
        >
          <p className="text-red-500 font-black uppercase text-sm mb-4 tracking-[0.2em]">Loyalty Program</p>
          <h2 className="text-6xl font-black italic uppercase mb-8 tracking-tighter">Your Kingdom <br/> In One App</h2>
          <p className="text-gray-400 text-xl leading-relaxed mb-12 max-w-md font-medium">
            Earn "Crowns" with every order and redeem them for free food. Plus, exclusive mobile-only coupons every single day.
          </p>
          <div className="flex gap-4">
            <button className="bg-white text-black font-black italic uppercase px-8 py-4 rounded-2xl flex items-center gap-3 hover:bg-yellow-400 transition-all">
               <span>🍎</span> App Store
            </button>
            <button className="bg-white text-black font-black italic uppercase px-8 py-4 rounded-2xl flex items-center gap-3 hover:bg-yellow-400 transition-all">
               <span>🤖</span> Play Store
            </button>
          </div>
        </motion.div>
        
        <div className="flex-1 relative">
          <motion.div 
            className="w-80 h-[600px] bg-zinc-900 border-8 border-zinc-800 rounded-[3.5rem] relative overflow-hidden shadow-[0_50px_100px_rgba(0,0,0,0.5)]"
            whileHover={{ rotateY: 10, rotateX: 5 }}
            style={{ perspective: 1000 }}
          >
            <div className="h-full bg-red-600 p-8 flex flex-col justify-between">
              <div className="text-4xl">👑</div>
              <div className="space-y-4">
                <div className="w-full h-8 bg-white/20 rounded-lg animate-pulse" />
                <div className="w-3/4 h-8 bg-white/20 rounded-lg animate-pulse" />
              </div>
              <div className="w-full h-20 bg-yellow-400 rounded-2xl flex items-center justify-center font-black text-black italic">
                CLAIME CROWN
              </div>
            </div>
          </motion.div>
          {/* Floating Element */}
          <motion.div 
            className="absolute -top-10 -right-10 w-32 h-32 bg-yellow-400 rounded-3xl flex items-center justify-center text-5xl shadow-2xl border-4 border-black font-black"
            animate={{ y: [0, -20, 0], rotate: [0, 10, 0] }}
            transition={{ duration: 4, repeat: Infinity }}
          >
            🍔
          </motion.div>
        </div>
      </section>

      {/* 🛒 SIDE CART DRAWER */}
      <AnimatePresence>
        {isCartOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsCartOpen(false)}
              className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[100]"
            />
            <motion.div 
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="fixed right-0 top-0 h-full w-full max-w-md bg-zinc-900 z-[101] shadow-2xl p-10 flex flex-col"
            >
              <div className="flex justify-between items-center mb-10">
                <h2 className="text-4xl font-black italic uppercase">Your Tray</h2>
                <button onClick={() => setIsCartOpen(false)} className="text-3xl hover:text-red-600">✕</button>
              </div>

              <div className="flex-1 overflow-y-auto space-y-6 no-scrollbar">
                {cart.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center opacity-30">
                    <span className="text-8xl mb-4">🍽️</span>
                    <p className="text-xl font-bold uppercase italic">Your tray is empty</p>
                  </div>
                ) : (
                  cart.map((item) => (
                    <motion.div 
                      layout
                      key={item.id}
                      initial={{ opacity: 0, x: 50 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="flex items-center gap-6 bg-white/5 p-4 rounded-3xl group"
                    >
                      <img src={item.image} className="w-20 h-20 object-contain group-hover:scale-110 transition-transform" />
                      <div className="flex-1">
                        <h3 className="font-black uppercase italic italic leading-none mb-2">{item.name}</h3>
                        <p className="text-yellow-500 font-black">₹{item.price}</p>
                      </div>
                      <div className="flex flex-col items-end gap-2">
                         <span className="text-xs font-bold text-gray-500 uppercase">Qty: {item.quantity}</span>
                         <button onClick={() => removeFromCart(item.id)} className="text-red-600 font-bold hover:underline uppercase text-xs">Remove</button>
                      </div>
                    </motion.div>
                  ))
                )}
              </div>

              {cart.length > 0 && (
                <div className="pt-10 border-t border-white/10 space-y-6">
                  <div className="flex justify-between items-end">
                    <span className="text-gray-500 font-bold uppercase">Total Order</span>
                    <span className="text-5xl font-black text-white italic italic">₹{totalPrice}</span>
                  </div>
                  <button className="w-full bg-yellow-400 text-black font-black italic uppercase py-6 rounded-3xl text-xl hover:bg-white transition-all shadow-[0_20px_40px_rgba(234,179,8,0.2)]">
                    Checkout Now
                  </button>
                </div>
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* 🛒 BOTTOM STICKY BAR (Mobile Friendly) */}
      <AnimatePresence>
        {totalItems > 0 && !isCartOpen && (
          <motion.div 
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }}
            className="fixed bottom-10 left-1/2 -translate-x-1/2 w-[90%] max-w-xl z-50 pointer-events-none"
          >
            <div 
              onClick={() => setIsCartOpen(true)}
              className="bg-red-600/90 backdrop-blur-2xl p-6 rounded-[2.5rem] flex justify-between items-center shadow-2xl border border-white/10 cursor-pointer pointer-events-auto hover:scale-105 transition-transform group"
            >
              <div className="pl-4">
                <p className="text-[10px] uppercase font-black text-yellow-400 tracking-widest mb-1">Items in Tray</p>
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-black text-white italic italic">{totalItems}</span>
                  <span className="text-sm font-bold text-white/50 uppercase">Burgers Waiting</span>
                </div>
              </div>
              <button className="bg-white text-black font-black italic uppercase px-10 py-4 rounded-2xl group-hover:bg-yellow-400 transition-colors shadow-xl">
                View Tray &rarr;
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <footer className="pt-40 pb-20 px-6 border-t border-white/5">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-12">
          <div className="text-center md:text-left">
            <h2 className="text-3xl font-black italic uppercase mb-4">Burger King</h2>
            <p className="text-gray-600 font-bold max-w-sm">Crafted with fire. Served with pride. Since 1954.</p>
          </div>
          <div className="flex gap-12 text-gray-500 font-black uppercase text-xs tracking-[0.2em]">
            <a href="#" className="hover:text-red-600 transition-colors">Privacy</a>
            <a href="#" className="hover:text-red-600 transition-colors">Terms</a>
            <a href="#" className="hover:text-red-600 transition-colors">Career</a>
            <a href="#" className="hover:text-red-600 transition-colors">Locations</a>
          </div>
          <div className="flex gap-6 text-2xl">
            <span>FB</span>
            <span>TW</span>
            <span>IG</span>
          </div>
        </div>
        <p className="mt-20 text-center text-gray-800 text-[10px] font-black uppercase tracking-[0.5em]">
          &copy; 2026 Burger King Corporation. All Rights Reserved. Not a real website.
        </p>
      </footer>
    </div>
  );
}


