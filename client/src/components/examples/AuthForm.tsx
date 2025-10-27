import { useState } from 'react';
import AuthForm from '../AuthForm';

export default function AuthFormExample() {
  const [isLogin, setIsLogin] = useState(true);
  
  return (
    <div className="p-8 min-h-screen bg-background flex items-center justify-center">
      <AuthForm
        isLogin={isLogin}
        onSubmit={(data) => console.log('Form submitted:', data)}
        onToggleMode={() => setIsLogin(!isLogin)}
      />
    </div>
  );
}