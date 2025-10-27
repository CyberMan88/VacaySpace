import { useState } from 'react';
import Header from '../Header';

export default function HeaderExample() {
  const [isLoggedIn, setIsLoggedIn] = useState(true);
  const [isDarkMode, setIsDarkMode] = useState(false);
  
  return (
    <div className="min-h-screen bg-background">
      <Header
        isLoggedIn={isLoggedIn}
        userName="John Doe"
        userRole="admin"
        onLogin={() => setIsLoggedIn(true)}
        onLogout={() => setIsLoggedIn(false)}
        onAddVacation={() => console.log('Add vacation clicked')}
        isDarkMode={isDarkMode}
        onThemeToggle={() => setIsDarkMode(!isDarkMode)}
      />
      <div className="p-8">
        <h2 className="text-2xl font-bold">Sample Content</h2>
        <p className="text-muted-foreground">This shows how the header looks on a page.</p>
      </div>
    </div>
  );
}