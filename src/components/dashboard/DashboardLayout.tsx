import { ReactNode, useState } from 'react';
import { Sidebar, MobileSidebar, SidebarContext } from '@/components/layout/Sidebar';
import { cn } from '@/lib/utils';

type DashboardLayoutProps = {
  children: ReactNode;
};

const DashboardLayout = ({ children }: DashboardLayoutProps) => {
  const [isCollapsed, setIsCollapsed] = useState(false);

  const toggleCollapsed = () => {
    setIsCollapsed(prev => !prev);
  };

  return (
    <SidebarContext.Provider value={{ isCollapsed, toggleCollapsed }}>
      <div className="min-h-screen bg-background">
        {/* Desktop Sidebar */}
        <Sidebar className="hidden md:flex" />

        {/* Main Content */}
        <div className={cn(
          "min-h-screen transition-all duration-300 ease-in-out",
          isCollapsed ? 'md:pl-20' : 'md:pl-64'
        )}>
          <div className="sticky top-0 z-40">
            <div className="flex h-14 items-center px-4">
              <MobileSidebar>
                <Sidebar />
              </MobileSidebar>
            </div>
          </div>

          <main className="container mx-auto p-3">
            <div className="mx-auto max-w-7xl">
              {children}
            </div>
          </main>
        </div>
      </div>
    </SidebarContext.Provider>
  );
};

export default DashboardLayout;