import React from 'react';
import { ShieldCheck, LogOut as LogoutIcon } from 'lucide-react';
import { StaffTab } from './StaffTab';
import { LeavesTab } from './LeavesTab';
import { ReportsTab } from './ReportsTab';
import { HolidaysTab } from './HolidaysTab';
import { AttendanceTab } from './AttendanceTab';
import { User, LeaveRequest, AttendanceRecord, PayrollEntry, Holiday, AttendanceSummary } from '../../types';

interface AdminDashboardProps {
  currentUser: User | null;
  handleLogout: () => void;
  adminTab: 'staff' | 'leaves' | 'reports' | 'holidays' | 'attendance';
  setAdminTab: (tab: 'staff' | 'leaves' | 'reports' | 'holidays' | 'attendance') => void;
  staffList: User[];
  setShowAddStaff: (val: boolean) => void;
  toggleStaffStatus: (staff: User) => void;
  setStaffToDelete: (staff: User) => void;
  adminLeaves: LeaveRequest[];
  handleLeaveAction: (id: number, status: string) => void;
  selectedStaffId: string;
  setSelectedStaffId: (val: string) => void;
  reportDateFilter: string;
  setReportDateFilter: (val: string) => void;
  reportData: AttendanceRecord[];
  payrollData: PayrollEntry[];
  holidays: Holiday[];
  summary: AttendanceSummary | null;
  handleAddHoliday: (h: Partial<Holiday>) => void;
  handleDeleteHoliday: (id: number) => void;
  handleUploadPayslip: (userId: number, month: string, year: number, file: File) => void;
  downloadDayWiseReport: () => void;
  downloadPayrollReport: () => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  handleLogout,
  adminTab,
  setAdminTab,
  staffList,
  setShowAddStaff,
  toggleStaffStatus,
  setStaffToDelete,
  adminLeaves,
  handleLeaveAction,
  selectedStaffId,
  setSelectedStaffId,
  reportDateFilter,
  setReportDateFilter,
  reportData,
  payrollData,
  holidays,
  handleAddHoliday,
  handleDeleteHoliday,
  handleUploadPayslip,
  downloadDayWiseReport,
  downloadPayrollReport
}) => {
  return (
    <div className="min-h-screen bg-zinc-50 pb-12">
      <header className="bg-white border-b border-zinc-200 px-6 py-4 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-zinc-900 p-2 rounded-xl">
              <ShieldCheck className="text-white w-5 h-5" />
            </div>
            <div>
              <h1 className="font-bold text-lg leading-tight">Admin Console</h1>
              <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest">Control Center</p>
            </div>
          </div>
          <div className="hidden md:flex items-center bg-zinc-100 p-1 rounded-xl gap-1">
            <button 
              onClick={() => setAdminTab('staff')}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${adminTab === 'staff' ? 'bg-white text-zinc-900 shadow-sm' : 'text-zinc-500 hover:text-zinc-900'}`}
            >
              Staff Members
            </button>
            <button 
              onClick={() => setAdminTab('leaves')}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${adminTab === 'leaves' ? 'bg-white text-zinc-900 shadow-sm' : 'text-zinc-500 hover:text-zinc-900'}`}
            >
              Leave Requests
            </button>
            <button 
              onClick={() => setAdminTab('reports')}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${adminTab === 'reports' ? 'bg-white text-zinc-900 shadow-sm' : 'text-zinc-500 hover:text-zinc-900'}`}
            >
              Consolidated Report
            </button>
            <button 
              onClick={() => setAdminTab('attendance')}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${adminTab === 'attendance' ? 'bg-white text-zinc-900 shadow-sm' : 'text-zinc-500 hover:text-zinc-900'}`}
            >
              Attendance Logs
            </button>
            <button 
              onClick={() => setAdminTab('holidays')}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${adminTab === 'holidays' ? 'bg-white text-zinc-900 shadow-sm' : 'text-zinc-500 hover:text-zinc-900'}`}
            >
              Holidays
            </button>
          </div>
          <button onClick={handleLogout} className="p-2 text-zinc-400 hover:text-zinc-900 transition-colors">
            <LogoutIcon className="w-5 h-5" />
          </button>
        </div>
        {/* Mobile Tabs */}
        <div className="md:hidden flex border-t border-zinc-100 mt-4 pt-2 overflow-x-auto no-scrollbar gap-2">
          <button 
            onClick={() => setAdminTab('staff')}
            className={`whitespace-nowrap px-4 py-2 rounded-lg text-[10px] font-bold uppercase tracking-widest transition-all ${adminTab === 'staff' ? 'bg-zinc-900 text-white' : 'text-zinc-400'}`}
          >
            Staff
          </button>
          <button 
            onClick={() => setAdminTab('leaves')}
            className={`whitespace-nowrap px-4 py-2 rounded-lg text-[10px] font-bold uppercase tracking-widest transition-all ${adminTab === 'leaves' ? 'bg-zinc-900 text-white' : 'text-zinc-400'}`}
          >
            Leaves
          </button>
          <button 
            onClick={() => setAdminTab('reports')}
            className={`whitespace-nowrap px-4 py-2 rounded-lg text-[10px] font-bold uppercase tracking-widest transition-all ${adminTab === 'reports' ? 'bg-zinc-900 text-white' : 'text-zinc-400'}`}
          >
            Reports
          </button>
          <button 
            onClick={() => setAdminTab('attendance')}
            className={`whitespace-nowrap px-4 py-2 rounded-lg text-[10px] font-bold uppercase tracking-widest transition-all ${adminTab === 'attendance' ? 'bg-zinc-900 text-white' : 'text-zinc-400'}`}
          >
            Attendance
          </button>
          <button 
            onClick={() => setAdminTab('holidays')}
            className={`whitespace-nowrap px-4 py-2 rounded-lg text-[10px] font-bold uppercase tracking-widest transition-all ${adminTab === 'holidays' ? 'bg-zinc-900 text-white' : 'text-zinc-400'}`}
          >
            Holidays
          </button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 pt-8 space-y-8">
        {adminTab === 'staff' && (
          <StaffTab 
            staffList={staffList}
            setShowAddStaff={setShowAddStaff}
            toggleStaffStatus={toggleStaffStatus}
            setStaffToDelete={setStaffToDelete}
          />
        )}

        {adminTab === 'leaves' && (
          <LeavesTab 
            adminLeaves={adminLeaves}
            handleLeaveAction={handleLeaveAction}
          />
        )}

        {adminTab === 'reports' && (
          <ReportsTab 
            selectedStaffId={selectedStaffId}
            setSelectedStaffId={setSelectedStaffId}
            reportDateFilter={reportDateFilter}
            setReportDateFilter={setReportDateFilter}
            staffList={staffList}
            reportData={reportData}
            payrollData={payrollData}
            onUploadPayslip={handleUploadPayslip}
            downloadDayWiseReport={downloadDayWiseReport}
            downloadPayrollReport={downloadPayrollReport}
          />
        )}

        {adminTab === 'attendance' && (
          <AttendanceTab 
            reportData={reportData}
          />
        )}

        {adminTab === 'holidays' && (
          <HolidaysTab 
            holidays={holidays}
            onAdd={handleAddHoliday}
            onDelete={handleDeleteHoliday}
          />
        )}
      </main>
    </div>
  );
};
