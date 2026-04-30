import { ShoppingCart, Search, Menu, Phone, Headset, Smartphone, Package, MapPin, Instagram, Facebook, LogIn, LogOut, Edit3, Trash2, Plus, X, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import React, { useState, useEffect, useMemo } from 'react';
import { auth, db, loginWithGoogle, logout, handleFirestoreError, OperationType } from './lib/firebase';
import { collection, onSnapshot, doc, setDoc, deleteDoc, query, orderBy, getDocFromServer } from 'firebase/firestore';
import { onAuthStateChanged, User } from 'firebase/auth';

// --- Types ---
interface Product {
  id: string;
  name: string;
  price: number;
  displayPrice: string;
  category: 'Phones' | 'Accessories';
  brand: string;
  image: string;
  badge?: string;
  features: string[];
}

const ADMIN_EMAILS = ['hatemrougestore@gmail.com', 'razikhemilirazi@gmail.com'];
const ADMIN_PIN = 'hatem0099';
const WHATSAPP_NUMBER = '21696301662';
const INSTAGRAM_HANDLE = 'rouge_store_mahdia';

const INITIAL_PRODUCTS: Product[] = [
  {
    id: '1',
    name: 'iPhone 15 Pro - Titanium Red',
    price: 4299,
    displayPrice: '4,299 TND',
    category: 'Phones',
    brand: 'Apple',
    image: 'https://images.unsplash.com/photo-1696446701796-da61225697cc?auto=format&fit=crop&q=80&w=800',
    badge: 'Trending',
    features: ['A17 Pro Chip', '48MP Camera', 'USB-C']
  },
  {
    id: '2',
    name: 'Samsung Galaxy S24 Ultra',
    price: 3899,
    displayPrice: '3,899 TND',
    category: 'Phones',
    brand: 'Samsung',
    image: 'https://images.unsplash.com/photo-1707248387063-e38029517178?auto=format&fit=crop&q=80&w=800',
    badge: 'New',
    features: ['Galaxy AI', '200MP Camera', 'S Pen']
  },
  {
    id: '3',
    name: 'AirPods Pro (2nd Gen)',
    price: 899,
    displayPrice: '899 TND',
    category: 'Accessories',
    brand: 'Apple',
    image: 'https://images.unsplash.com/photo-1628210180423-996ff3ef4234?auto=format&fit=crop&q=80&w=800',
    features: ['H2 Chip', 'Active Noise Cancellation', 'Spatial Audio']
  },
  {
    id: '4',
    name: 'Premium Leather Magsafe Case',
    price: 149,
    displayPrice: '149 TND',
    category: 'Accessories',
    brand: 'Other',
    image: 'https://images.unsplash.com/photo-1603313011101-31c3497d9e51?auto=format&fit=crop&q=80&w=800',
    features: ['Genuine Leather', 'MagSafe Compatible', 'Drop Protection']
  },
  {
    id: '5',
    name: 'Anker Nano 30W Charger',
    price: 85,
    displayPrice: '85 TND',
    category: 'Accessories',
    brand: 'Other',
    image: 'https://images.unsplash.com/photo-1698246820546-24fa338dc9c0?auto=format&fit=crop&q=80&w=800',
    features: ['GaN Technology', 'Ultra Compact', 'Fast Charging']
  },
  {
    id: '6',
    name: 'Xiaomi 14 Pro',
    price: 2499,
    displayPrice: '2,499 TND',
    category: 'Phones',
    brand: 'Xiaomi',
    image: 'https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?auto=format&fit=crop&q=80&w=800',
    features: ['Leica Optics', 'Snapdragon 8 Gen 3', '120W Charging']
  },
  {
    id: '7',
    name: 'Samsung Galaxy Watch 6',
    price: 949,
    displayPrice: '949 TND',
    category: 'Accessories',
    brand: 'Samsung',
    image: 'https://images.unsplash.com/photo-1544117518-e79632102bd9?auto=format&fit=crop&q=80&w=800',
    features: ['Health Monitoring', 'OLED Display', 'Sleep Tracking']
  },
  {
    id: '8',
    name: 'Sony WH-1000XM5',
    price: 1299,
    displayPrice: '1,299 TND',
    category: 'Accessories',
    brand: 'Other',
    image: 'https://images.unsplash.com/photo-1644737554464-1ed7cab3995f?auto=format&fit=crop&q=80&w=800',
    features: ['Industry-leading NC', '30 Hour Battery', 'Multi-point Connection']
  }
];

// --- Components ---

const ContactModal = ({ product, onClose }: { product: Product, onClose: () => void }) => {
  const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(`Hello Rouge Store, I am interested in the ${product.name}. Is it available?`)}`;
  const instagramUrl = `https://www.instagram.com/${INSTAGRAM_HANDLE}/`;

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-6 bg-slate-900/60 backdrop-blur-sm">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white w-full max-w-sm rounded-[2.5rem] shadow-2xl overflow-hidden"
      >
        <div className="p-8 text-center">
          <div className="w-16 h-16 bg-brand-red/10 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <ShoppingCart className="text-brand-red" size={32} />
          </div>
          <h2 className="text-2xl font-black text-slate-900 mb-2">Order This Item</h2>
          <p className="text-sm font-bold text-brand-red mb-4 underline decoration-brand-red/20 underline-offset-4">اطلب هذا المنتج</p>
          <p className="text-slate-500 text-sm mb-8">Choose your preferred way to contact <span className="font-bold text-brand-red">Rouge Store Mahdia</span> to complete your purchase.</p>
          
          <div className="space-y-3">
            <a 
              href={whatsappUrl} 
              target="_blank" 
              rel="noopener noreferrer"
              className="flex flex-col items-center justify-center w-full bg-[#25D366] text-white py-3 rounded-2xl font-bold hover:opacity-90 transition-all shadow-lg shadow-green-100"
            >
              <div className="flex items-center gap-3">
                <Phone size={20} /> WhatsApp
              </div>
              <span className="text-[10px] opacity-80 mt-1">واتساب</span>
            </a>
            <a 
              href={instagramUrl} 
              target="_blank" 
              rel="noopener noreferrer"
              className="flex flex-col items-center justify-center w-full bg-gradient-to-tr from-[#f9ce34] via-[#ee2a7b] to-[#6228d7] text-white py-3 rounded-2xl font-bold hover:opacity-90 transition-all shadow-lg shadow-purple-100"
            >
              <div className="flex items-center gap-3">
                <Instagram size={20} /> Instagram
              </div>
              <span className="text-[10px] opacity-80 mt-1">إنستغرام</span>
            </a>
          </div>
          
          <button 
            onClick={onClose}
            className="mt-6 text-slate-400 text-xs font-bold uppercase tracking-widest hover:text-slate-600 transition-colors flex flex-col items-center mx-auto"
          >
            Go Back
            <span className="text-[10px] mt-1">رجوع</span>
          </button>
        </div>
      </motion.div>
    </div>
  );
};

const AdminProductModal = ({ product, onClose, onSave }: { product?: Product, onClose: () => void, onSave: (p: Partial<Product>) => void }) => {
  const [formData, setFormData] = useState<Partial<Product>>(product || {
    name: '',
    price: 0,
    displayPrice: '',
    category: 'Phones',
    brand: '',
    image: '',
    badge: '',
    features: []
  });

  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center p-6 bg-slate-900/60 backdrop-blur-sm">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white w-full max-w-xl rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
      >
        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
          <h2 className="text-xl font-bold">{product ? 'Edit Product' : 'Add New Product'}</h2>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full"><X size={20} /></button>
        </div>
        <div className="flex-1 overflow-y-auto p-6 space-y-4 text-left">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Name</label>
              <input value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:border-brand-red outline-none" />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Brand</label>
              <input value={formData.brand} onChange={e => setFormData({...formData, brand: e.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:border-brand-red outline-none" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Price (Number)</label>
              <input type="number" value={formData.price} onChange={e => setFormData({...formData, price: Number(e.target.value)})} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:border-brand-red outline-none" />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Display Price</label>
              <input value={formData.displayPrice} onChange={e => setFormData({...formData, displayPrice: e.target.value})} placeholder="e.g. 4,299 TND" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:border-brand-red outline-none" />
            </div>
          </div>
          <div className="space-y-1 text-left">
            <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Category</label>
            <select value={formData.category} onChange={e => setFormData({...formData, category: e.target.value as any})} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:border-brand-red outline-none">
              <option value="Phones">Phones</option>
              <option value="Accessories">Accessories</option>
            </select>
          </div>
          <div className="space-y-1 text-left">
            <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Image URL</label>
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1 space-y-2">
                <input 
                  value={formData.image} 
                  onChange={e => setFormData({...formData, image: e.target.value})} 
                  placeholder="https://..." 
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:border-brand-red outline-none" 
                />
                <p className="text-[10px] text-slate-400 font-medium italic">Tip: Right-click an image online and select "Copy Image Address" to get a valid link.</p>
              </div>
              <div className="w-24 h-24 bg-slate-100 rounded-2xl flex items-center justify-center overflow-hidden border border-slate-200 shrink-0">
                {formData.image ? (
                  <img src={formData.image} alt="Preview" className="w-full h-full object-cover" onError={(e) => (e.currentTarget.style.display = 'none')} />
                ) : (
                  <Smartphone size={24} className="text-slate-300" />
                )}
              </div>
            </div>
          </div>
          <div className="space-y-1 text-left">
            <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Badge (Optional)</label>
            <input value={formData.badge} onChange={e => setFormData({...formData, badge: e.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:border-brand-red outline-none" />
          </div>
          <div className="space-y-1 text-left">
            <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Features (Comma separated)</label>
            <input 
              value={(formData.features || []).join(', ')} 
              onChange={e => setFormData({...formData, features: e.target.value.split(',').map(f => f.trim()).filter(f => f.length > 0)})} 
              placeholder="e.g. 128GB, 48MP Camera, USB-C"
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:border-brand-red outline-none" 
            />
          </div>
        </div>
        <div className="p-6 bg-slate-50 border-t border-slate-100 flex gap-3">
          <button onClick={onClose} className="flex-1 py-3 font-bold text-slate-500 hover:text-slate-900 transition-colors">Cancel</button>
          <button onClick={() => onSave(formData)} className="flex-[2] bg-brand-red text-white py-3 rounded-xl font-bold hover:bg-brand-red-dark shadow-lg shadow-red-200 transition-all">Save Changes</button>
        </div>
      </motion.div>
    </div>
  );
};

const PinModal = ({ onVerify, onClose }: { onVerify: (pin: string) => void, onClose: () => void }) => {
  const [pin, setPin] = useState('');
  const [error, setError] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pin === ADMIN_PIN) {
      onVerify(pin);
    } else {
      setError(true);
      setPin('');
    }
  };

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-6 bg-slate-900/80 backdrop-blur-md">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white w-full max-w-sm rounded-[2rem] p-8 shadow-2xl text-center"
      >
        <div className="w-16 h-16 bg-brand-red/10 rounded-full flex items-center justify-center mx-auto mb-6 text-brand-red">
          <Edit3 size={32} />
        </div>
        <h2 className="text-xl font-black mb-2">Admin Security</h2>
        <p className="text-slate-500 text-xs font-medium mb-8 leading-relaxed uppercase tracking-widest">Enter your administrator code to access management features.</p>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <input 
            type="password" 
            autoFocus
            placeholder="••••••••"
            value={pin}
            onChange={e => { setPin(e.target.value); setError(false); }}
            className={`w-full bg-slate-50 border ${error ? 'border-red-500' : 'border-slate-200'} rounded-2xl px-6 py-4 text-center text-2xl font-black tracking-[0.5em] focus:border-brand-red outline-none transition-all`}
          />
          {error && <p className="text-red-500 text-[10px] font-bold uppercase tracking-widest">Incorrect code. Please try again.</p>}
          <div className="flex gap-2">
            <button type="button" onClick={onClose} className="flex-1 py-4 font-bold text-slate-400 hover:text-slate-600 transition-colors">Cancel</button>
            <button type="submit" className="flex-[2] bg-slate-900 text-white py-4 rounded-2xl font-bold hover:bg-black transition-all">Unlock</button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

const Navbar = ({ onSearch, user, onLogin, onLogout, onNavClick }: { onSearch: (val: string) => void, user: User | null, onLogin: () => void, onLogout: () => void, onNavClick: (id: string) => void }) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
    onSearch(e.target.value);
  };

  const isAdmin = user?.email && ADMIN_EMAILS.includes(user.email);


  const [dbStatus, setDbStatus] = useState<'Checking' | 'Connected' | 'Error text-red-500'>('Checking');

  useEffect(() => {
    const check = async () => {
      try {
        await getDocFromServer(doc(db, 'test', 'ping'));
        setDbStatus('Connected');
      } catch (e) {
        setDbStatus('Error text-red-500');
      }
    };
    check();
  }, []);

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 border-b ${isScrolled ? 'bg-white/90 backdrop-blur-md shadow-sm h-16' : 'bg-white h-20'} border-slate-200`}>
      <div className="container mx-auto px-6 h-full flex items-center justify-between">
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
          <div className="w-9 h-9 bg-brand-red rounded-lg flex items-center justify-center text-white font-black text-xl shadow-md shadow-red-200 relative">
            R
            {isAdmin && (
              <div className={`absolute -bottom-1 -right-1 w-2.5 h-2.5 rounded-full border-2 border-white ${dbStatus === 'Connected' ? 'bg-green-500' : 'bg-red-500'}`} title={`DB: ${dbStatus}`} />
            )}
          </div>
          <div className="flex flex-col md:flex-row md:items-baseline md:gap-2">
            <span className="text-xl font-extrabold tracking-tight text-slate-900 group">
              <span className="text-brand-red">ROUGE</span> STORE
            </span>
            <span className="text-slate-400 font-light italic text-xs hidden md:block">Mahdia</span>
          </div>
        </div>

        <div className="hidden md:flex items-center gap-8 text-sm font-semibold text-slate-600">
          <button onClick={() => onNavClick('products')} className="flex flex-col items-center hover:text-brand-red transition-all cursor-pointer">
            <span>Smartphones</span>
            <span className="text-[8px] opacity-70">هواتف ذكية</span>
          </button>
          <button onClick={() => onNavClick('products')} className="flex flex-col items-center hover:text-brand-red transition-all cursor-pointer">
            <span>Accessories</span>
            <span className="text-[8px] opacity-70">أكسسوارات</span>
          </button>
          <button onClick={() => onNavClick('promo')} className="flex flex-col items-center hover:text-brand-red transition-all cursor-pointer">
            <span>Repairs</span>
            <span className="text-[8px] opacity-70">تصليح</span>
          </button>
          <button onClick={() => onNavClick('promo')} className="flex flex-col items-center hover:text-brand-red transition-all cursor-pointer">
            <span>Contact</span>
            <span className="text-[8px] opacity-70">اتصال</span>
          </button>
        </div>

        <div className="flex items-center gap-4">
          <button 
            className="md:hidden p-2 text-slate-800 hover:bg-slate-100 rounded-lg transition-colors"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            {isMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
          <div className="hidden sm:flex items-center gap-2 bg-slate-100 px-4 py-2 rounded-full border border-transparent focus-within:border-slate-200 focus-within:bg-white transition-all">
            <Search size={14} className="text-slate-400" />
            <input 
              type="text" 
              placeholder="Search... | بحث..." 
              className="bg-transparent outline-none text-xs w-24 md:w-32 text-slate-800" 
              value={searchQuery}
              onChange={handleChange}
            />
          </div>
          {!user ? (
            <button onClick={onLogin} className="p-2 text-slate-400 hover:text-brand-red transition-colors flex items-center gap-2 text-xs font-bold uppercase tracking-widest">
              <LogIn size={18} />
              <span className="hidden lg:block">Login</span>
            </button>
          ) : (
            <button onClick={onLogout} className="p-2 text-slate-400 hover:text-brand-red transition-colors flex items-center gap-2 text-xs font-bold uppercase tracking-widest">
              <LogOut size={18} />
              <span className="hidden lg:block">Sign Out</span>
            </button>
          )}
          <button className="relative p-2 text-slate-800 hover:bg-slate-100 rounded-lg transition-colors">
            <ShoppingCart size={20} />
            <span className="absolute -top-1 -right-1 bg-brand-red text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-bold">3</span>
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-white border-t border-slate-100 overflow-hidden"
          >
            <div className="p-6 flex flex-col gap-6 font-bold text-slate-700">
              <button onClick={() => { onNavClick('products'); setIsMenuOpen(false); }} className="flex items-center justify-between hover:text-brand-red transition-all cursor-pointer">
                <span>Smartphones | هواتف ذكية</span>
                <ChevronRight size={16} />
              </button>
              <button onClick={() => { onNavClick('products'); setIsMenuOpen(false); }} className="flex items-center justify-between hover:text-brand-red transition-all cursor-pointer">
                <span>Accessories | أكسسوارات</span>
                <ChevronRight size={16} />
              </button>
              <button onClick={() => { onNavClick('promo'); setIsMenuOpen(false); }} className="flex items-center justify-between hover:text-brand-red transition-all cursor-pointer">
                <span>Repairs | تصليح</span>
                <ChevronRight size={16} />
              </button>
              <button onClick={() => { onNavClick('promo'); setIsMenuOpen(false); }} className="flex items-center justify-between hover:text-brand-red transition-all cursor-pointer">
                <span>Contact | اتصال</span>
                <ChevronRight size={16} />
              </button>
              
              <div className="pt-4 border-t border-slate-100 flex flex-col gap-4">
                <p className="text-[10px] uppercase tracking-widest text-slate-400">Quick Search | بحث سريع</p>
                <div className="flex items-center gap-2 bg-slate-50 px-4 py-3 rounded-xl border border-slate-100">
                  <Search size={16} className="text-slate-400" />
                  <input 
                    type="text" 
                    placeholder="Search catalog..." 
                    className="bg-transparent outline-none text-sm w-full" 
                    value={searchQuery}
                    onChange={handleChange}
                  />
                </div>
              </div>

              {!user ? (
                <button 
                  onClick={() => { onLogin(); setIsMenuOpen(false); }}
                  className="w-full bg-slate-900 text-white p-4 rounded-xl flex items-center justify-center gap-3 shadow-lg shadow-slate-200"
                >
                  <LogIn size={20} /> Login | تسجيل الدخول
                </button>
              ) : (
                <button 
                  onClick={() => { onLogout(); setIsMenuOpen(false); }}
                  className="w-full border-2 border-slate-100 text-slate-400 p-4 rounded-xl flex items-center justify-center gap-3"
                >
                  <LogOut size={20} /> Sign Out | تسجيل الخروج
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

const Hero = ({ onNavClick }: { onNavClick: (id: string) => void }) => {
  return (
    <section className="relative pt-20 overflow-hidden bg-white">
      <div className="flex flex-col md:flex-row min-h-[500px]">
        <motion.div 
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="flex-1 p-10 md:p-20 flex flex-col justify-center"
        >
          <span className="bg-red-50 text-brand-red text-[10px] font-bold uppercase tracking-widest px-3 py-1 rounded-full w-fit mb-6">
            New Arrival | وصل حديثاً
          </span>
          <h1 className="text-5xl md:text-6xl lg:text-7xl font-black text-slate-900 leading-tight mb-6 text-balance">
            Welcome to <span className="text-brand-red">Rouge</span><br />Store Mahdia
          </h1>
          <h2 className="text-xl md:text-2xl font-bold text-slate-800 mb-6 rtl">
            مرحباً بكم في روج ستور <span className="text-brand-red">المهدية</span>
          </h2>
          <p className="text-slate-500 text-sm md:text-base mb-2 max-w-sm leading-relaxed">
            Experience the latest flagship smartphones and authentic accessories with exclusive Mahdia local support.
          </p>
          <p className="text-slate-400 text-sm md:text-base mb-10 max-w-sm leading-relaxed font-medium">
            اكتشف أحدث الهواتف الذكية والأكسسوارات الأصلية مع دعم محلي حصري في المهدية.
          </p>
          <div className="flex flex-wrap gap-3">
            <a 
              href={`https://wa.me/${WHATSAPP_NUMBER}`}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-brand-red text-white px-6 py-4 rounded-xl font-bold text-sm shadow-lg shadow-red-200 hover:bg-brand-red-dark transition-all w-full sm:w-fit flex flex-col items-center justify-center"
            >
              <div className="flex items-center gap-2">
                <Phone size={18} /> WhatsApp
              </div>
              <span className="text-[10px] opacity-80 mt-1">واتساب</span>
            </a>
            <a 
              href={`https://www.instagram.com/${INSTAGRAM_HANDLE}/`}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-gradient-to-tr from-[#f9ce34] via-[#ee2a7b] to-[#6228d7] text-white px-6 py-4 rounded-xl font-bold text-sm shadow-lg shadow-purple-200 hover:opacity-90 transition-all w-full sm:w-fit flex flex-col items-center justify-center"
            >
              <div className="flex items-center gap-2">
                <Instagram size={18} /> Instagram
              </div>
              <span className="text-[10px] opacity-80 mt-1">إنستغرام</span>
            </a>
            <button 
              onClick={() => onNavClick('products')}
              className="bg-slate-50 text-slate-900 px-6 py-4 rounded-xl font-bold text-sm border border-slate-200 hover:bg-slate-100 transition-all w-full sm:w-fit flex flex-col items-center justify-center"
            >
              <span>Browse Catalog</span>
              <span className="text-[10px] text-slate-400 mt-1">تصفح الكتالوج</span>
            </button>
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1 }}
          className="flex-1 relative bg-brand-red flex items-center justify-center py-20 px-10"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-white/20 to-transparent opacity-100 w-32 z-10 hidden md:block"></div>
          <div className="relative z-20">
            <motion.div
              initial={{ rotate: 12, y: 50 }}
              animate={{ rotate: 6, y: 0 }}
              transition={{ duration: 1.2, ease: "easeOut" }}
              className="w-48 md:w-56 lg:w-64 aspect-[1/2] bg-slate-900 rounded-[3rem] border-[6px] border-slate-800 shadow-2xl flex items-center justify-center relative transform"
            >
              <div className="absolute top-6 w-16 h-1 bg-slate-800 rounded-full"></div>
              <div className="w-12 h-12 rounded-full bg-brand-red/20 blur-2xl"></div>
              <img 
                src="https://images.unsplash.com/photo-1696446701796-da61225697cc?auto=format&fit=crop&q=80&w=400" 
                alt="Active Device" 
                className="absolute inset-0 w-full h-full object-cover rounded-[2.6rem] opacity-80"
              />
            </motion.div>
            <div className="absolute -right-10 -bottom-10 w-40 h-40 bg-white/10 rounded-full blur-3xl"></div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

const Categories = ({ onNavClick }: { onNavClick: (id: string) => void }) => {
  const cats = [
    { name: 'Latest Phones', arabic: 'أحدث الهواتف', icon: <Smartphone size={24} />, count: '24+ Models', color: 'bg-indigo-50 text-indigo-600' },
    { name: 'Audio Gear', arabic: 'أجهزة الصوت', icon: <Headset size={24} />, count: '15+ Models', color: 'bg-rose-50 text-rose-600' },
    { name: 'Cases & Protection', arabic: 'الأغطية والحماية', icon: <Package size={24} />, count: '100+ Designs', color: 'bg-amber-50 text-amber-600' },
    { name: 'Fast Charging', arabic: 'الشحن السريع', icon: <Phone size={24} />, count: '30+ Models', color: 'bg-emerald-50 text-emerald-600' },
  ];

  return (
    <section className="py-20 bg-slate-50/50">
      <div className="container mx-auto px-6">
        <div className="flex items-center justify-between mb-12">
          <div className="flex flex-col">
            <h2 className="text-3xl font-display font-bold">Shop by Category</h2>
            <span className="text-sm font-bold text-slate-400 mt-1 uppercase tracking-widest text-right md:text-left">تسوق حسب الفئة</span>
          </div>
          <button 
            onClick={() => onNavClick('products')}
            className="text-brand-red font-bold text-sm hover:underline flex flex-col items-end cursor-pointer"
          >
            <span>View All</span>
            <span className="text-[10px] font-black uppercase">عرض الكل</span>
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {cats.map((cat, idx) => (
            <motion.div 
              key={idx}
              whileHover={{ y: -5 }}
              onClick={() => onNavClick('products')}
              className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm hover:shadow-md transition-all cursor-pointer group"
            >
              <div className={`w-14 h-14 ${cat.color} rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform`}>
                {cat.icon}
              </div>
              <h3 className="text-lg font-bold mb-1">{cat.name}</h3>
              <h4 className="text-md font-bold text-slate-400 mb-1">{cat.arabic}</h4>
              <p className="text-slate-500 text-sm">{cat.count}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

const ProductSection = ({ 
  products, 
  onEdit, 
  onDelete, 
  isAdmin,
  onAddProduct,
  onBuy
}: { 
  products: Product[], 
  onEdit: (p: Product) => void, 
  onDelete: (id: string) => void, 
  isAdmin: boolean,
  onAddProduct: () => void,
  onBuy: (p: Product) => void
}) => {
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [activeBrand, setActiveBrand] = useState<string>('All');
  const [priceRange, setPriceRange] = useState<number>(5000);

  const filteredProducts = products.filter(p => {
    const matchesCategory = activeCategory === 'All' || p.category === activeCategory;
    const matchesBrand = activeBrand === 'All' || p.brand === activeBrand;
    const matchesPrice = p.price <= priceRange;
    return matchesCategory && matchesBrand && matchesPrice;
  });

  const brands = ['All', 'Apple', 'Samsung', 'Xiaomi', 'Other'];
  const categories = ['All', 'Phones', 'Accessories'];

  return (
    <section className="py-20" id="products">
      <div className="container mx-auto px-6">
        <div className="flex flex-col lg:flex-row gap-12">
          {/* Sidebar Filters */}
          <aside className="lg:w-64 shrink-0">
            <div className="sticky top-32 space-y-10">
              {isAdmin && (
                <button 
                  onClick={onAddProduct}
                  className="w-full flex items-center justify-center gap-2 bg-brand-red text-white py-4 rounded-2xl text-xs font-bold uppercase tracking-widest hover:bg-brand-red-dark transition-all shadow-xl shadow-red-200 mb-4"
                >
                  <Plus size={18} /> New Product
                </button>
              )}
              <div>
                <h4 className="text-sm font-bold uppercase tracking-widest text-slate-400 mb-2 underline decoration-brand-red/30 decoration-2 underline-offset-4">Categories</h4>
                <p className="text-[10px] font-black text-slate-300 mb-6 uppercase tracking-[0.2em]">الفئات</p>
                <div className="space-y-2">
                  {categories.map(cat => (
                    <button
                      key={cat}
                      onClick={() => setActiveCategory(cat)}
                      className={`block w-full text-left px-4 py-2 rounded-xl text-sm font-semibold transition-all ${activeCategory === cat ? 'bg-brand-red text-white shadow-lg shadow-brand-red/20' : 'text-slate-600 hover:bg-slate-100'}`}
                    >
                      <div className="flex justify-between items-center">
                        <span>{cat}</span>
                        <span className="text-[10px] opacity-70">
                          {cat === 'All' ? 'الكل' : cat === 'Phones' ? 'هواتف' : 'أكسسوارات'}
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="text-sm font-bold uppercase tracking-widest text-slate-400 mb-2 underline decoration-brand-red/30 decoration-2 underline-offset-4">Brands</h4>
                <p className="text-[10px] font-black text-slate-300 mb-6 uppercase tracking-[0.2em]">العلامات التجارية</p>
                <div className="flex flex-wrap gap-2">
                  {brands.map(brand => (
                    <button
                      key={brand}
                      onClick={() => setActiveBrand(brand)}
                      className={`px-4 py-2 rounded-full text-xs font-bold border transition-all flex flex-col items-center ${activeBrand === brand ? 'bg-slate-900 text-white border-slate-900' : 'border-slate-200 text-slate-600 hover:border-brand-red hover:text-brand-red'}`}
                    >
                      <span>{brand}</span>
                      <span className="text-[8px] opacity-70">{brand === 'All' ? 'الكل' : brand === 'Other' ? 'أخرى' : ''}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex flex-col mb-4">
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm font-bold uppercase tracking-widest text-slate-400 underline decoration-brand-red/30 decoration-2 underline-offset-4">Max Price</h4>
                    <span className="text-xs font-black text-brand-red bg-brand-red/5 px-2 py-1 rounded-md">{priceRange} TND</span>
                  </div>
                  <p className="text-[10px] font-black text-slate-300 mt-1 uppercase tracking-[0.2em]">أقصى سعر</p>
                </div>
                <input 
                  type="range" 
                  min="50" 
                  max="5000" 
                  step="50"
                  value={priceRange}
                  onChange={(e) => setPriceRange(parseInt(e.target.value))}
                  className="w-full accent-brand-red h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer mb-2"
                />
                <div className="flex justify-between text-[10px] font-bold text-slate-400">
                  <span>50 TND</span>
                  <span>5,000 TND</span>
                </div>
              </div>
            </div>
          </aside>

          {/* Product Grid */}
          <div className="flex-1">
            <div className="flex items-center justify-between mb-10">
              <div>
                <div className="flex flex-col">
                  <h2 className="text-2xl md:text-3xl font-display font-bold text-slate-900">
                    {activeCategory === 'All' ? 'Collection' : activeCategory === 'Phones' ? 'Phones' : 'Accessories'}
                  </h2>
                  <span className="text-sm font-bold text-slate-400 mt-1 uppercase tracking-widest">
                    {activeCategory === 'All' ? 'المجموعة' : activeCategory === 'Phones' ? 'هواتف' : 'أكسسوارات'}
                  </span>
                </div>
                <p className="text-sm text-slate-500 font-medium tracking-tight mt-1">Found {filteredProducts.length} items | تم العثور على {filteredProducts.length} عناصر</p>
              </div>
              <div className="flex gap-2">
                <button 
                  onClick={() => {
                    setActiveCategory('All');
                    setActiveBrand('All');
                    setPriceRange(5000);
                  }}
                  className="text-xs font-bold text-slate-400 hover:text-brand-red transition-colors flex flex-col items-end"
                >
                  <span>Clear Filters</span>
                  <span className="text-[10px] font-black underline decoration-slate-200 uppercase mt-0.5">مسح الفلتر</span>
                </button>
              </div>
            </div>

            {filteredProducts.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
                <AnimatePresence mode="popLayout">
                  {filteredProducts.map((product) => (
                    <motion.div 
                      key={product.id}
                      layout
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ duration: 0.3 }}
                      className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all group overflow-hidden relative"
                      id={`product-${product.id}`}
                    >
                      {isAdmin && (
                        <div className="absolute top-6 right-6 z-10 flex gap-2">
                           <button onClick={() => onEdit(product)} className="w-8 h-8 bg-white/90 backdrop-blur rounded-lg shadow-sm flex items-center justify-center text-slate-600 hover:text-brand-red transition-colors"><Edit3 size={14} /></button>
                           <button onClick={() => onDelete(product.id)} className="w-8 h-8 bg-white/90 backdrop-blur rounded-lg shadow-sm flex items-center justify-center text-slate-600 hover:text-brand-red transition-colors"><Trash2 size={14} /></button>
                        </div>
                      )}
                      <div className="h-48 bg-slate-50 rounded-xl mb-4 flex items-center justify-center overflow-hidden relative">
                        {product.image ? (
                          <img 
                            src={product.image} 
                            alt={product.name}
                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                            referrerPolicy="no-referrer"
                            onError={(e) => {
                              e.currentTarget.src = 'https://images.unsplash.com/photo-1556656793-062ff9878258?auto=format&fit=crop&q=80&w=800'; // Fallback tech image
                            }}
                          />
                        ) : (
                          <div className="flex flex-col items-center text-slate-300">
                            <Smartphone size={32} />
                            <span className="text-[8px] font-bold uppercase mt-2 text-center leading-tight">No Photo<br />لا توجد صورة</span>
                          </div>
                        )}
                        {product.badge && (
                          <div className="absolute bottom-2 left-2 bg-brand-red text-white text-[9px] font-black px-2 py-0.5 rounded-full uppercase">
                            {product.badge}
                          </div>
                        )}
                      </div>
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-[10px] font-bold text-brand-red uppercase tracking-widest px-2 py-0.5 bg-brand-red/5 rounded-md">{product.category}</span>
                        <span className="text-[10px] font-bold text-slate-400 border border-slate-100 px-2 py-0.5 rounded-md">{product.brand}</span>
                      </div>
                      <h3 className="font-bold text-slate-800 text-sm mb-1 min-h-[40px] line-clamp-2">{product.name}</h3>
                      
                      <div className="flex flex-wrap gap-1 mb-4 text-[9px] font-medium text-slate-500">
                        {(product.features || []).map((f, i) => (
                          <span key={i} className="bg-slate-50 px-1.5 py-0.5 rounded">
                            {f}
                          </span>
                        ))}
                      </div>

                      <div className="flex items-center justify-between pt-4 border-t border-slate-50 mt-auto">
                        <span className="text-brand-red font-black text-xl">{product.displayPrice || `${product.price} TND`}</span>
                        <button 
                          onClick={() => onBuy(product)}
                          className="bg-slate-900 text-white w-8 h-8 rounded-lg flex items-center justify-center hover:bg-brand-red transition-colors"
                        >
                          <ShoppingCart size={14} />
                        </button>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            ) : (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex flex-col items-center justify-center py-32 text-center"
              >
                <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center text-slate-300 mb-6 font-bold text-2xl">?</div>
                <h3 className="text-xl font-bold text-slate-900 mb-2">No matching products</h3>
                <p className="text-slate-500 max-w-xs text-sm">No results match your filters.</p>
                <button 
                  onClick={() => {
                    setActiveCategory('All');
                    setActiveBrand('All');
                    setPriceRange(5000);
                  }}
                  className="mt-6 bg-brand-red text-white px-6 py-3 rounded-xl font-bold text-sm shadow-lg shadow-brand-red/20 transform hover:-translate-y-1 transition-all"
                >
                  Reset filters
                </button>
              </motion.div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

const PromoSection = () => {
  return (
    <section className="container mx-auto px-6 py-20 text-left" id="promo">
      <div className="relative rounded-[32px] overflow-hidden bg-slate-900 px-8 py-16 md:p-20 flex flex-col md:flex-row items-center justify-between text-white shadow-2xl">
        <div className="absolute top-0 right-0 w-1/2 h-full bg-brand-red -skew-x-12 translate-x-20 z-0 hidden md:block" />
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="relative z-10 max-w-xl text-center md:text-left mb-10 md:mb-0"
        >
          <h2 className="text-4xl md:text-5xl font-black mb-6 leading-tight">
            Ready to <span className="text-brand-red">Upgrade</span> your tech?
          </h2>
          <h3 className="text-2xl md:text-3xl font-bold text-white mb-6">
            جاهز <span className="text-brand-red">لتطوير</span> أجهزتك؟
          </h3>
          <p className="text-base md:text-lg text-slate-400 font-medium mb-2">
            Visit us in Mahdia center for expert advice and the best prices on the latest gadgets.
          </p>
          <p className="text-base md:text-lg text-slate-500 font-medium mb-8">
            زورونا في مركز المهدية للحصول على نصائح الخبراء وأفضل الأسعار لأحدث الأجهزة.
          </p>
          <div className="flex flex-wrap gap-3 justify-center md:justify-start">
            <a 
              href={`https://wa.me/${WHATSAPP_NUMBER}`}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-brand-red text-white px-8 py-4 rounded-xl font-bold uppercase tracking-widest text-xs hover:bg-brand-red-dark transition-all shadow-xl shadow-brand-red/20 flex flex-col items-center justify-center"
            >
              <div className="flex items-center gap-2">
                <Phone size={16} /> Contact WhatsApp
              </div>
              <span className="text-[10px] opacity-70 mt-1">اتصل عبر واتساب</span>
            </a>
            <a 
              href={`https://www.instagram.com/${INSTAGRAM_HANDLE}/`}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-white text-slate-900 px-8 py-4 rounded-xl font-bold uppercase tracking-widest text-xs hover:bg-slate-50 transition-all shadow-xl shadow-white/10 flex flex-col items-center justify-center border border-white/20"
            >
              <div className="flex items-center gap-2">
                <Instagram size={16} /> Contact Instagram
              </div>
              <span className="text-[10px] opacity-70 mt-1">اتصل عبر إنستغرام</span>
            </a>
          </div>
        </motion.div>
        <div className="relative z-10 hidden lg:block">
           <div className="w-64 h-40 bg-white/5 rounded-2xl border border-white/10 backdrop-blur-sm p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-brand-red rounded-full flex items-center justify-center"><Phone size={20} /></div>
                <div className="h-2 w-24 bg-white/20 rounded-full"></div>
              </div>
              <div className="space-y-2">
                <div className="h-2 w-full bg-white/10 rounded-full"></div>
                <div className="h-2 w-3/4 bg-white/10 rounded-full"></div>
              </div>
           </div>
        </div>
      </div>
    </section>
  );
};

const Footer = () => {
  return (
    <footer className="h-auto md:h-16 bg-slate-900 text-white flex flex-col md:flex-row items-center justify-between px-6 md:px-10 py-6 md:py-0 text-[10px] font-medium uppercase tracking-[0.2em] shrink-0 border-t border-slate-800">
      <div className="flex flex-col md:flex-row gap-4 md:gap-8 items-center mb-4 md:mb-0">
        <div className="flex items-center gap-2">
          <div className="w-5 h-5 bg-brand-red rounded flex items-center justify-center text-[10px] font-black">R</div>
          <div className="flex flex-col">
            <span className="font-extrabold tracking-widest">Rouge Store Mahdia</span>
            <span className="text-[8px] opacity-60">روج ستور المهدية</span>
          </div>
        </div>
        <span className="text-slate-500 hidden md:block">•</span>
        <div className="flex flex-col items-center">
          <span>Rue de la Corniche, Mahdia</span>
          <span className="text-[8px] opacity-60">شارع الكورنيش، المهدية</span>
        </div>
        <span className="text-slate-500 hidden md:block">•</span>
        <span>+216 96 301 662</span>
      </div>

      <div className="flex flex-col md:flex-row gap-4 md:gap-8 items-center">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
          <div className="flex flex-col items-center">
            <span className="text-brand-red">Open until 8:00 PM</span>
            <span className="text-[8px] text-brand-red opacity-80">مفتوح حتى الساعة 8 مساءً</span>
          </div>
        </div>
        <span className="text-slate-500 hidden md:block">•</span>
        <div className="flex gap-6 uppercase">
          <a href="https://www.facebook.com/search/top?q=rouge%20store%20mahdia" target="_blank" rel="noreferrer" className="hover:text-brand-red transition-colors">Facebook</a>
          <a href={`https://www.instagram.com/${INSTAGRAM_HANDLE}/`} target="_blank" rel="noreferrer" className="hover:text-brand-red transition-colors">Instagram</a>
        </div>
      </div>
    </footer>
  );
};

export default function App() {
  const [products, setProducts] = useState<Product[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [contactingProduct, setContactingProduct] = useState<Product | null>(null);
  const [isAdminUnlocked, setIsAdminUnlocked] = useState(false);
  const [showPinModal, setShowPinModal] = useState(false);
  const [pendingAdminAction, setPendingAdminAction] = useState<(() => void) | null>(null);

  const handleNavClick = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      const offset = 80;
      const bodyRect = document.body.getBoundingClientRect().top;
      const elementRect = el.getBoundingClientRect().top;
      const elementPosition = elementRect - bodyRect;
      const offsetPosition = elementPosition - offset;

      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth'
      });
    }
  };

  // Auth Listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
      if (!u || !u.email || !ADMIN_EMAILS.includes(u.email)) {
        setIsAdminUnlocked(false);
      }
    });
    return () => unsubscribe();
  }, []);

  // Check if admin is truly allowed
  const isAdminInternal = user?.email && ADMIN_EMAILS.includes(user.email);

  // Products Listener
  useEffect(() => {
    let isMounted = true;
    const q = query(collection(db, 'products'), orderBy('name', 'asc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const pList: Product[] = [];
      snapshot.forEach((doc) => {
        pList.push({ id: doc.id, ...doc.data() } as Product);
      });
      
      if (isMounted) {
        setProducts(pList);
        setIsLoading(false);

        // Seed if empty
        if (pList.length === 0) {
          seedInitialData();
        }
      }
    }, (error) => {
      if (isMounted) {
        handleFirestoreError(error, OperationType.LIST, 'products');
      }
    });

    return () => {
      isMounted = false;
      unsubscribe();
    };
  }, []);

  const seedInitialData = async () => {
    try {
      for (const p of INITIAL_PRODUCTS) {
        const id = Math.random().toString(36).substr(2, 9);
        const dataToSeed = { ...p };
        // @ts-ignore - id exists on p but we don't want it in the data
        delete dataToSeed.id;
        await setDoc(doc(db, 'products', id), dataToSeed);
      }
    } catch (e) {
      console.warn("Seeding failed - likely permissions", e);
    }
  };

  const filteredProducts = useMemo(() => {
    return products.filter(p => 
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.brand.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.category.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [products, searchQuery]);

  const ensureAdminUnlocked = (action: () => void) => {
    if (isAdminUnlocked) {
      action();
    } else {
      setPendingAdminAction(() => action);
      setShowPinModal(true);
    }
  };

  const handleEdit = (p: Product) => ensureAdminUnlocked(() => setEditingProduct(p));
  const handleAddProduct = () => ensureAdminUnlocked(() => setIsAdding(true));

  const handleDelete = async (id: string) => {
    ensureAdminUnlocked(async () => {
      if (!window.confirm('Are you sure you want to delete this product?')) return;
      try {
        await deleteDoc(doc(db, 'products', id));
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `products/${id}`);
      }
    });
  };

  const saveProduct = async (p: Partial<Product>) => {
    try {
      const id = p.id || Math.random().toString(36).substr(2, 9);
      const dataToSave = { ...p };
      delete dataToSave.id;
      await setDoc(doc(db, 'products', id), dataToSave, { merge: true });
      setEditingProduct(null);
      setIsAdding(false);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'products');
    }
  };

  const handlePinVerify = () => {
    setIsAdminUnlocked(true);
    setShowPinModal(false);
    if (pendingAdminAction) {
      pendingAdminAction();
      setPendingAdminAction(null);
    }
  };

  const isAdmin = user?.email && ADMIN_EMAILS.includes(user.email);

  return (
    <div className="min-h-screen selection:bg-brand-red selection:text-white bg-slate-50">
      <Navbar 
        onSearch={setSearchQuery} 
        user={user} 
        onLogin={loginWithGoogle} 
        onLogout={logout} 
        onNavClick={handleNavClick}
      />
      
      <main className="pt-2">
        <Hero onNavClick={handleNavClick} />
        <Categories onNavClick={handleNavClick} />
        
        <ProductSection 
          products={filteredProducts} 
          onEdit={handleEdit} 
          onDelete={handleDelete}
          isAdmin={isAdmin}
          onAddProduct={handleAddProduct}
          onBuy={(p) => setContactingProduct(p)}
        />

        <PromoSection />
      </main>

      <Footer />

      {(editingProduct || isAdding) && (
        <AdminProductModal 
          product={editingProduct || undefined} 
          onClose={() => { setEditingProduct(null); setIsAdding(false); }} 
          onSave={saveProduct} 
        />
      )}

      {showPinModal && (
        <PinModal 
          onVerify={handlePinVerify} 
          onClose={() => { setShowPinModal(false); setPendingAdminAction(null); }} 
        />
      )}

      {contactingProduct && (
        <ContactModal 
          product={contactingProduct} 
          onClose={() => setContactingProduct(null)} 
        />
      )}

      {/* Loading Overlay */}
      {isLoading && products.length === 0 && (
        <div className="fixed inset-0 z-[200] bg-white flex items-center justify-center text-center p-10">
          <div className="flex flex-col items-center">
            <div className="w-12 h-12 border-4 border-slate-100 border-t-brand-red rounded-full animate-spin mb-4" />
            <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Syncing Rouge Database</span>
          </div>
        </div>
      )}
    </div>
  );
}
