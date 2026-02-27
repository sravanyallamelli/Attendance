import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { User, Phone } from 'lucide-react';

interface AddStaffModalProps {
  show: boolean;
  onClose: () => void;
  newStaff: { name: string; mobile: string; salary: string };
  setNewStaff: (val: any) => void;
  onSubmit: (e: React.FormEvent) => void;
}

export const AddStaffModal: React.FC<AddStaffModalProps> = ({ show, onClose, newStaff, setNewStaff, onSubmit }) => {
  return (
    <AnimatePresence>
      {show && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            exit={{ opacity: 0 }} 
            className="absolute inset-0 bg-zinc-900/60 backdrop-blur-sm" 
            onClick={onClose} 
          />
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }} 
            animate={{ scale: 1, opacity: 1 }} 
            exit={{ scale: 0.9, opacity: 0 }} 
            className="bg-white rounded-[40px] p-8 w-full max-w-md relative z-10 shadow-2xl"
          >
            <h2 className="text-2xl font-bold mb-6">Add New Staff</h2>
            <form onSubmit={onSubmit} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-zinc-500 uppercase tracking-widest mb-2 block">Full Name</label>
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400 w-5 h-5" />
                  <input 
                    type="text" 
                    value={newStaff.name}
                    onChange={e => setNewStaff({...newStaff, name: e.target.value})}
                    className="w-full pl-12 pr-4 py-3 bg-zinc-50 border border-zinc-200 rounded-2xl focus:ring-2 focus:ring-zinc-900 outline-none font-medium"
                    placeholder="Staff Name"
                    required
                  />
                </div>
              </div>
              <div>
                <label className="text-xs font-bold text-zinc-500 uppercase tracking-widest mb-2 block">Mobile Number</label>
                <div className="relative">
                  <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400 w-5 h-5" />
                  <input 
                    type="tel" 
                    value={newStaff.mobile}
                    onChange={e => setNewStaff({...newStaff, mobile: e.target.value})}
                    className="w-full pl-12 pr-4 py-3 bg-zinc-50 border border-zinc-200 rounded-2xl focus:ring-2 focus:ring-zinc-900 outline-none font-medium"
                    placeholder="10-digit number"
                    required
                  />
                </div>
              </div>
              <div>
                <label className="text-xs font-bold text-zinc-500 uppercase tracking-widest mb-2 block">Monthly Salary (₹)</label>
                <input 
                  type="number" 
                  value={newStaff.salary}
                  onChange={e => setNewStaff({...newStaff, salary: e.target.value})}
                  className="w-full px-4 py-3 bg-zinc-50 border border-zinc-200 rounded-2xl focus:ring-2 focus:ring-zinc-900 outline-none font-medium"
                  placeholder="e.g. 25000"
                  required
                />
              </div>
              <div className="flex gap-3 pt-4">
                <button type="button" onClick={onClose} className="flex-1 px-4 py-3 rounded-2xl font-bold text-zinc-500 hover:bg-zinc-100 transition-all">Cancel</button>
                <button type="submit" className="flex-1 px-4 py-3 bg-zinc-900 text-white rounded-2xl font-bold hover:bg-zinc-800 transition-all">Add Staff</button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
