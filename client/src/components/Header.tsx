import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { Plane, User, Settings, LogOut, Plus, Moon, Sun } from "lucide-react";

interface HeaderProps {
  isLoggedIn?: boolean;
  userName?: string;
  userRole?: 'admin' | 'user';
  onLogin?: () => void;
  onLogout?: () => void;
  onAddVacation?: () => void;
  isDarkMode?: boolean;
  onThemeToggle?: () => void;
}

export default function Header({
  isLoggedIn = false,
  userName,
  userRole,
  onLogin,
  onLogout,
  onAddVacation,
  isDarkMode = false,
  onThemeToggle
}: HeaderProps) {
  const handleLogin = () => {
    console.log('Login triggered');
    onLogin?.();
  };

  const handleLogout = () => {
    console.log('Logout triggered');
    onLogout?.();
  };

  const handleAddVacation = () => {
    console.log('Add vacation triggered');
    onAddVacation?.();
  };

  const handleThemeToggle = () => {
    console.log('Theme toggle triggered');
    onThemeToggle?.();
  };

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  return (
    <header className="w-full border-b bg-background sticky top-0 z-50">
      <div className="container mx-auto px-4 py-3">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary rounded-md flex items-center justify-center">
              <Plane className="w-5 h-5 text-primary-foreground" />
            </div>
            <h1 className="text-xl font-bold text-foreground" data-testid="text-logo">
              VacaySpace
            </h1>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-4">
            {/* Theme Toggle */}
            <Button
              variant="ghost"
              size="icon"
              onClick={handleThemeToggle}
              data-testid="button-theme-toggle"
            >
              {isDarkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </Button>

            {/* Add Vacation Button (Admin Only) */}
            {isLoggedIn && userRole === 'admin' && (
              <Button
                onClick={handleAddVacation}
                className="flex items-center gap-2"
                data-testid="button-add-vacation"
              >
                <Plus className="w-4 h-4" />
                Add Vacation
              </Button>
            )}

            {/* User Menu or Login */}
            {isLoggedIn ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild data-testid="button-user-menu">
                  <Button variant="ghost" className="flex items-center gap-2 p-2">
                    <Avatar className="w-8 h-8">
                      <AvatarImage src="" />
                      <AvatarFallback className="text-xs">
                        {userName ? getInitials(userName) : 'U'}
                      </AvatarFallback>
                    </Avatar>
                    <div className="hidden md:flex flex-col items-start">
                      <span className="text-sm font-medium" data-testid="text-username">
                        {userName || 'User'}
                      </span>
                      <Badge variant="secondary" className="text-xs">
                        {userRole === 'admin' ? 'Admin' : 'User'}
                      </Badge>
                    </div>
                  </Button>
                </DropdownMenuTrigger>
                
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuItem data-testid="button-profile">
                    <User className="mr-2 h-4 w-4" />
                    Profile
                  </DropdownMenuItem>
                  <DropdownMenuItem data-testid="button-settings">
                    <Settings className="mr-2 h-4 w-4" />
                    Settings
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleLogout} data-testid="button-logout">
                    <LogOut className="mr-2 h-4 w-4" />
                    Logout
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Button onClick={handleLogin} data-testid="button-login">
                Sign In
              </Button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}