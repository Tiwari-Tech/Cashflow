import { ReactNode, useState, createContext, useContext, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { 
  LayoutDashboard, 
  Receipt, 
  PieChart, 
  FileBarChart, 
  User, 
  LogOut, 
  Moon, 
  Sun, 
  ChevronLeft,
  Menu
} from "lucide-react";
import { useTheme } from "@/contexts/ThemeContext";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

type SidebarContextType = {
  isCollapsed: boolean;
  toggleCollapsed: () => void;
};

const SidebarContext = createContext<SidebarContextType>({
  isCollapsed: false,
  toggleCollapsed: () => {},
});

const navItems = [
  { icon: LayoutDashboard, label: "Dashboard", path: "/dashboard" },
  { icon: Receipt, label: "Transactions", path: "/transactions" },
  { icon: PieChart, label: "Categories", path: "/categories" },
  { icon: FileBarChart, label: "Reports", path: "/reports" },
  { icon: User, label: "Profile", path: "/profile" },
];

interface SidebarProps {
  className?: string;
}

function Sidebar({ className }: SidebarProps) {
  const { isCollapsed, toggleCollapsed } = useContext(SidebarContext);
  const location = useLocation();
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();
  const { toast } = useToast();
  const [userEmail, setUserEmail] = useState<string>("");
  const [userName, setUserName] = useState<string>("");
  const [userAvatar, setUserAvatar] = useState<string>("");

  useEffect(() => {
    const fetchUserProfile = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        setUserEmail(user.email || "");
        // Get first part of email as name if no user_metadata name exists
        const name = user.user_metadata?.name || user.user_metadata?.full_name || user.email?.split('@')[0] || "User";
        setUserName(name);
        // Use avatar_url from metadata or generate initials avatar
        setUserAvatar(user.user_metadata?.avatar_url || "");
      }
    };
    fetchUserProfile();
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    toast({
      title: "Logged out",
      description: "You have been successfully logged out.",
    });
    navigate("/auth");
  };

  return (
    <div
      className={cn(
        "fixed top-0 left-0 flex h-full flex-col gap-4 p-4 border-r transition-all duration-300 ease-in-out hover:w-64 group bg-background",
        isCollapsed ? "w-20" : "w-64",
        className
      )}
      onMouseEnter={() => isCollapsed && toggleCollapsed()}
      onMouseLeave={() => !isCollapsed && toggleCollapsed()}
    >
      <div className="flex items-center justify-between">
        <div className={cn(
          "flex items-center gap-3 transition-all duration-300",
          isCollapsed && "opacity-0"
        )}>
          <Avatar className="h-8 w-8">
            <AvatarImage src={userAvatar} alt={userName} />
            <AvatarFallback className="bg-primary text-primary-foreground">
              {userName.charAt(0).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div className="flex flex-col">
            <span className="font-semibold text-sm">{userName}</span>
            <span className="text-xs text-muted-foreground">{userEmail}</span>
          </div>
        </div>
      </div>

      <ScrollArea className="flex-1 py-4">
        <nav className="flex flex-col gap-2">
          {navItems.map(({ icon: Icon, label, path }) => {
            const isActive = location.pathname === path;
            return (
              <Button
                key={path}
                variant={isActive ? "secondary" : "ghost"}
                className={cn(
                  "flex items-center justify-start gap-3 px-3",
                  isCollapsed ? "justify-center" : ""
                )}
                onClick={() => navigate(path)}
              >
                <Icon className="h-5 w-5" />
                <span className={cn(
                  "transition-all duration-300",
                  isCollapsed ? "w-0 opacity-0 group-hover:w-auto group-hover:opacity-100" : "w-auto opacity-100"
                )}>
                  {label}
                </span>
              </Button>
            );
          })}
        </nav>
      </ScrollArea>

      <Separator />

      <div className="flex flex-col gap-2">
        <Button
          variant="ghost"
          className={cn(
            "flex items-center justify-start gap-3 px-3",
            isCollapsed ? "justify-center" : ""
          )}
          onClick={toggleTheme}
        >
          {theme === "light" ? (
            <Moon className="h-5 w-5" />
          ) : (
            <Sun className="h-5 w-5" />
          )}
          <span className={cn(
            "transition-all duration-300",
            isCollapsed ? "w-0 opacity-0 group-hover:w-auto group-hover:opacity-100" : "w-auto opacity-100"
          )}>
            {theme === "light" ? "Dark Mode" : "Light Mode"}
          </span>
        </Button>
        <Button
          variant="ghost"
          className={cn(
            "flex items-center justify-start gap-3 px-3",
            isCollapsed ? "justify-center" : ""
          )}
          onClick={handleLogout}
        >
          <LogOut className="h-5 w-5" />
          <span className={cn(
            "transition-all duration-300",
            isCollapsed ? "w-0 opacity-0 group-hover:w-auto group-hover:opacity-100" : "w-auto opacity-100"
          )}>
            Sign Out
          </span>
        </Button>
      </div>
    </div>
  );
}

interface MobileSidebarProps {
  children: ReactNode;
}

function MobileSidebar({ children }: MobileSidebarProps) {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="md:hidden">
          <Menu className="h-5 w-5" />
          <span className="sr-only">Toggle menu</span>
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="p-0 w-64 h-full">
        {children}
      </SheetContent>
    </Sheet>
  );
}

interface SidebarToggleProps {
  className?: string;
}

function SidebarToggle({ className }: SidebarToggleProps) {
  const { isCollapsed, toggleCollapsed } = useContext(SidebarContext);

  return (
    <Button
      variant="ghost"
      size="icon"
      className={cn("hidden md:flex", className)}
      onClick={toggleCollapsed}
    >
      <ChevronLeft className={cn(
        "h-4 w-4 transition-transform",
        isCollapsed && "rotate-180"
      )} />
      <span className="sr-only">Toggle sidebar</span>
    </Button>
  );
}

export { Sidebar, MobileSidebar, SidebarContext };