import React from 'react';
import { motion } from 'motion/react';
import { Phone, Loader2 } from 'lucide-react';

interface LoginProps {
  mobileInput: string;
  setMobileInput: (val: string) => void;
  handleLogin: (e: React.FormEvent) => void;
  isLoading: boolean;
}

export const Login: React.FC<LoginProps> = ({ mobileInput, setMobileInput, handleLogin, isLoading }) => {
  return (
    <div className="min-h-screen bg-zinc-50 flex items-center justify-center p-6">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white p-8 rounded-[40px] shadow-2xl max-w-md w-full border border-zinc-100"
      >
        <div className="flex flex-col items-center mb-8 text-center">
          <div className="bg-zinc-900 p-4 rounded-3xl mb-4 shadow-xl">
            <Phone className="text-white w-8 h-8" />
          </div>
          <h1 className="text-3xl font-bold text-zinc-900 mb-2">Staff Portal</h1>
          <p className="text-zinc-500 font-medium">Enter your mobile number to access your dashboard</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-6">
          <div>
            <label className="text-xs font-bold text-zinc-400 uppercase tracking-widest mb-2 block ml-1">Mobile Number</label>
            <input 
              type="tel" 
              value={mobileInput}
              onChange={(e) => setMobileInput(e.target.value)}
              placeholder="e.g. 9876543210"
              className="w-full px-6 py-4 bg-zinc-50 border border-zinc-200 rounded-2xl focus:ring-2 focus:ring-zinc-900 outline-none transition-all font-bold text-lg"
              required
            />
          </div>
          <button 
            type="submit" 
            disabled={isLoading}
            className="w-full bg-zinc-900 text-white py-4 rounded-2xl font-bold text-lg shadow-lg hover:bg-zinc-800 transition-all active:scale-[0.98] disabled:opacity-50 flex items-center justify-center gap-3"
          >
            {isLoading ? <Loader2 className="w-6 h-6 animate-spin" /> : 'Continue'}
          </button>
        </form>

        <div className="mt-8 pt-8 border-t border-zinc-100 text-center">
          <p className="text-[10px] text-zinc-400 font-bold uppercase tracking-widest">Authorized Access Only</p>
        </div>
      </motion.div>
    </div>
  );
};
