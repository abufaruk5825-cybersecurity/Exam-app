import React, { useState } from 'react';
import Sidebar from './Sidebar';
import Navbar from './Navbar';

interface StudentLayoutProps { children: React.ReactNode; }

const StudentLayout: React.FC<StudentLayoutProps> = ({ children }) => {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="flex h-screen w-full max-w-full overflow-hidden bg-background">
      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-navy-950/60 backdrop-blur-sm z-20 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div className={`
        fixed lg:relative z-30 lg:z-auto h-full transition-transform duration-300 ease-in-out flex-shrink-0
        ${mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        shadow-card-xl lg:shadow-none
      `}>
        <Sidebar
          collapsed={collapsed}
          onCollapse={setCollapsed}
          onMobileClose={() => setMobileOpen(false)}
        />
      </div>

      {/* Main content */}
      <div className="flex flex-col flex-1 min-w-0 w-full max-w-full overflow-hidden">
        <Navbar onMenuToggle={() => setMobileOpen(o => !o)} />
        <main className="flex-1 overflow-y-auto overflow-x-hidden min-w-0 w-full">
          <div className="max-w-[1440px] w-full mx-auto px-3.5 sm:px-6 lg:px-8 py-5 sm:py-6">
            <div className="animate-fade-in-up min-w-0 w-full">
              {children}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default StudentLayout;
