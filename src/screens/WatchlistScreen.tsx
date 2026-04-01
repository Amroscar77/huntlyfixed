import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../lib/AuthContext';
import { MarketService } from '../lib/MarketService';
import { Bell, Trash2, Plus, Search, TrendingDown, TrendingUp, Minus, Loader2 } from 'lucide-react';
import { cn } from '../lib/utils';

export default function WatchlistScreen() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [watchlist, setWatchlist] = useState<any[]>([]);
  const [newItem, setNewItem] = useState('');
  const [targetPrice, setTargetPrice] = useState('');
  const [loading, setLoading] = useState(false);
  const [summary, setSummary] = useState<{ item: string; change: number; currentPrice: number }[]>([]);
  const [summaryLoading, setSummaryLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    const unsub = MarketService.getWatchlist(user.uid, (items) => {
      setWatchlist(items);
    });
    return () => unsub();
  }, [user]);

  useEffect(() => {
    if (!user) return;
    setSummaryLoading(true);
    MarketService.getWatchlistSummary(user.uid).then((data) => {
      setSummary(data);
      setSummaryLoading(false);
    });
  }, [user, watchlist.length]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !newItem.trim()) return;
    setLoading(true);
    try {
      await MarketService.addToWatchlist(user.uid, newItem.trim(), targetPrice ? parseFloat(targetPrice) : undefined);
      setNewItem('');
      setTargetPrice('');
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleRemove = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    try {
      await MarketService.removeFromWatchlist(id);
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-6 pt-8 pb-20 space-y-8">
      <div className="text-center space-y-2">
        <h1 className="font-headline text-4xl font-black text-primary">Price Alerts</h1>
        <p className="text-on-surface-variant">Get notified when your favorite items drop in price.</p>
      </div>

      {/* Live Daily Summary */}
      <div className="bg-surface-container-low rounded-3xl p-8 border border-outline-variant/10 relative overflow-hidden group">
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-amber-100 rounded-xl flex items-center justify-center text-amber-600">
              <TrendingDown size={20} />
            </div>
            <h2 className="font-headline text-xl font-black text-on-surface">Your Watchlist Summary</h2>
          </div>

          {summaryLoading ? (
            <div className="flex items-center gap-2 text-outline text-sm">
              <Loader2 size={14} className="animate-spin" />
              <span>Loading price changes...</span>
            </div>
          ) : summary.length === 0 ? (
            <p className="text-on-surface-variant text-sm leading-relaxed">
              {watchlist.length === 0
                ? 'Add items to your watchlist to see price trends here.'
                : 'No recent price data for your watched items yet.'}
            </p>
          ) : (
            <div className="space-y-2">
              {summary.map((s) => (
                <div key={s.item} className="flex items-center justify-between">
                  <span className="font-bold text-on-surface capitalize">{s.item}</span>
                  <div className="flex items-center gap-2">
                    <span className="font-black text-on-surface">{s.currentPrice} EGP</span>
                    <span className={cn(
                      'flex items-center gap-1 text-xs font-bold px-2 py-0.5 rounded-full',
                      s.change < 0 ? 'bg-emerald-100 text-emerald-700' : s.change > 0 ? 'bg-red-100 text-red-700' : 'bg-surface-container text-outline'
                    )}>
                      {s.change < 0 ? <TrendingDown size={10} /> : s.change > 0 ? <TrendingUp size={10} /> : <Minus size={10} />}
                      {s.change > 0 ? '+' : ''}{s.change}%
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
        <div className="absolute -right-10 -bottom-10 w-40 h-40 bg-amber-500/5 rounded-full blur-2xl group-hover:bg-amber-500/10 transition-colors"></div>
      </div>

      {/* Add Form */}
      <form onSubmit={handleAdd} className="bg-surface-container-lowest rounded-3xl p-6 border border-outline-variant/10 shadow-xl space-y-4">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-grow relative">
            <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-outline" />
            <input
              type="text"
              placeholder="Item name (e.g. Milk)"
              value={newItem}
              onChange={(e) => setNewItem(e.target.value)}
              className="w-full bg-surface-container-low border border-outline-variant/20 rounded-2xl pl-12 pr-4 py-4 text-sm focus:outline-none focus:border-primary transition-all"
            />
          </div>
          <div className="w-full sm:w-32 relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-primary font-bold">£</span>
            <input
              type="number"
              placeholder="Target"
              value={targetPrice}
              onChange={(e) => setTargetPrice(e.target.value)}
              className="w-full bg-surface-container-low border border-outline-variant/20 rounded-2xl pl-8 pr-4 py-4 text-sm focus:outline-none focus:border-primary transition-all"
            />
          </div>
          <button
            disabled={loading || !newItem.trim()}
            className="signature-gradient text-white px-8 py-4 rounded-2xl font-bold shadow-lg active:scale-95 transition-all disabled:opacity-50 flex items-center justify-center"
          >
            {loading ? <Loader2 size={20} className="animate-spin" /> : <Plus size={20} />}
          </button>
        </div>
      </form>

      {/* Watchlist */}
      <div className="space-y-6">
        <h3 className="text-xs font-black uppercase tracking-widest text-outline ml-1">Your Watchlist ({watchlist.length})</h3>
        {watchlist.length === 0 ? (
          <div className="text-center py-20 bg-surface-container-low rounded-3xl border-2 border-dashed border-outline-variant/20">
            <Bell size={48} className="mx-auto text-outline/30 mb-4" />
            <p className="text-outline font-bold">Your watchlist is empty.</p>
            <p className="text-xs text-outline/60 mt-1 uppercase tracking-widest">Add items to get real-time alerts</p>
          </div>
        ) : (
          watchlist.map((item) => (
            <div
              key={item.id}
              onClick={() => navigate(`/?q=${item.itemName}`)}
              className="bg-white rounded-3xl p-6 border border-outline-variant/10 shadow-lg flex items-center justify-between group animate-in fade-in slide-in-from-bottom duration-300 cursor-pointer hover:border-primary/30 transition-all"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center text-primary">
                  <Bell size={24} />
                </div>
                <div>
                  <h3 className="font-bold text-on-surface capitalize">{item.itemName}</h3>
                  <p className="text-xs text-outline font-medium">
                    {item.targetPrice ? `Alert below: ${item.targetPrice} EGP` : 'Any price drop'}
                  </p>
                </div>
              </div>
              <button
                onClick={(e) => handleRemove(e, item.id)}
                className="p-3 text-outline hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"
              >
                <Trash2 size={20} />
              </button>
            </div>
          ))
        )}
      </div>

      {/* Suggested Items */}
      <div className="space-y-6">
        <h3 className="text-xs font-black uppercase tracking-widest text-outline ml-1">Popular in Cairo</h3>
        <div className="grid grid-cols-2 gap-4">
          {['Milk', 'Bread', 'Eggs', 'Coffee'].map((item) => (
            <button
              key={item}
              onClick={() => setNewItem(item)}
              className="bg-surface-container-low hover:bg-primary/5 border border-outline-variant/10 rounded-2xl p-4 text-left transition-all group"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="font-bold text-on-surface">{item}</span>
                <Plus size={16} className="text-primary opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
              <p className="text-[10px] text-outline font-bold uppercase tracking-widest">Tap to watch</p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
