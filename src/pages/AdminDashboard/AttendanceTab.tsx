import React from 'react';
import { motion } from 'motion/react';
import { LogIn, LogOut, MapPin, Camera } from 'lucide-react';
import { AttendanceRecord } from '../../types';

interface AttendanceTabProps {
  reportData: AttendanceRecord[];
}

export const AttendanceTab: React.FC<AttendanceTabProps> = ({ reportData }) => {
  return (
    <motion.section 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-[32px] p-8 shadow-sm border border-zinc-200"
    >
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <Camera className="w-5 h-5 text-zinc-400" />
          <h2 className="font-bold text-xl">Attendance Logs</h2>
        </div>
        <span className="text-[10px] text-zinc-400 font-bold uppercase tracking-widest">
          {reportData?.length || 0} Records
        </span>
      </div>

      <div className="space-y-4">
        {reportData && reportData.length > 0 ? (
          reportData.map((record, index) => (
            <div key={index} className="flex items-center justify-between p-4 bg-zinc-50 rounded-2xl border border-zinc-100">
              <div className="flex items-center gap-4">
                <div className={`p-3 rounded-xl ${record.type === 'IN' ? 'bg-emerald-100 text-emerald-600' : 'bg-rose-100 text-rose-600'}`}>
                  {record.type === 'IN' ? <LogIn className="w-5 h-5" /> : <LogOut className="w-5 h-5" />}
                </div>
                <div>
                  <p className="font-bold text-sm">{record.name}</p>
                  <div className="flex items-center gap-2 text-[10px] text-zinc-500 font-medium">
                    <span>{new Date(record.timestamp).toLocaleDateString()}</span>
                    <span>•</span>
                    <span>{new Date(record.timestamp).toLocaleTimeString()}</span>
                  </div>
                </div>
              </div>
              
              <div className="flex items-center gap-4">
                {record.lat && record.lng && (
                  <a 
                    href={`https://www.google.com/maps?q=${record.lat},${record.lng}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2 text-zinc-400 hover:text-blue-500 transition-colors"
                    title="View Location"
                  >
                    <MapPin className="w-4 h-4" />
                  </a>
                )}
                {record.photo ? (
                  <img 
                    src={record.photo} 
                    alt="Punch" 
                    className="w-10 h-10 rounded-lg object-cover border border-zinc-200 shadow-sm"
                  />
                ) : (
                  <div className="w-10 h-10 rounded-lg bg-zinc-200 border border-zinc-300 flex items-center justify-center">
                    <Camera className="w-4 h-4 text-zinc-400" />
                  </div>
                )}
              </div>
            </div>
          ))
        ) : (
          <p className="text-center py-12 text-zinc-400 text-sm font-medium">No attendance logs found</p>
        )}
      </div>
    </motion.section>
  );
};
