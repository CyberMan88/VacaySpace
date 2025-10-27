import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Header from "@/components/Header";
import VacationGrid from "@/components/VacationGrid";
import VacationForm from "@/components/VacationForm";
import AuthForm from "@/components/AuthForm";
import { useTheme } from "@/contexts/ThemeContext";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { vacationsAPI, countriesAPI } from "@/lib/api";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

interface Vacation {
  id: string;
  destination: string;
  country: string;
  description: string;
  price: number;
  startDate: string;
  endDate: string;
  imageUrl: string;
  likesCount: number;
  isLiked: boolean;
}

export default function VacationDashboard() {
  const { theme, toggleTheme } = useTheme();
  const { user, login, register, logout, isLoading: authLoading } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isLoginMode, setIsLoginMode] = useState(true);
  const [isVacationFormOpen, setIsVacationFormOpen] = useState(false);
  const [editingVacation, setEditingVacation] = useState<string | null>(null);

  // Fetch vacations
  const { data: vacations = [], isLoading: vacationsLoading } = useQuery({
    queryKey: ['vacations'],
    queryFn: vacationsAPI.getAll,
    enabled: !authLoading
  });

  // Fetch countries for form
  const { data: countries = [] } = useQuery({
    queryKey: ['countries'],
    queryFn: countriesAPI.getAll
  });

  // Like mutation
  const likeMutation = useMutation({
    mutationFn: vacationsAPI.like,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['vacations'] });
      toast({
        title: "Success",
        description: "Vacation liked successfully",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    }
  });

  // Unlike mutation
  const unlikeMutation = useMutation({
    mutationFn: vacationsAPI.unlike,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['vacations'] });
      toast({
        title: "Success",
        description: "Vacation unliked successfully",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    }
  });

  // Delete mutation
  const deleteMutation = useMutation({
    mutationFn: vacationsAPI.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['vacations'] });
      toast({
        title: "Success",
        description: "Vacation deleted successfully",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    }
  });

  // Create vacation mutation
  const createMutation = useMutation({
    mutationFn: vacationsAPI.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['vacations'] });
      setIsVacationFormOpen(false);
      toast({
        title: "Success",
        description: "Vacation created successfully",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    }
  });

  // Update vacation mutation
  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: FormData }) =>
      vacationsAPI.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['vacations'] });
      setIsVacationFormOpen(false);
      setEditingVacation(null);
      toast({
        title: "Success",
        description: "Vacation updated successfully",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    }
  });

  const handleLogin = () => {
    setIsAuthModalOpen(true);
    setIsLoginMode(true);
  };

  const handleLogout = () => {
    logout();
    toast({
      title: "Success",
      description: "Logged out successfully",
    });
  };

  const handleAuthSubmit = async (data: any) => {
    try {
      if (isLoginMode) {
        await login(data.email, data.password);
        toast({
          title: "Success",
          description: "Logged in successfully",
        });
      } else {
        await register({
          firstName: data.firstName,
          lastName: data.lastName,
          email: data.email,
          password: data.password
        });
        toast({
          title: "Success",
          description: "Account created successfully",
        });
      }
      setIsAuthModalOpen(false);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const handleLike = (vacationId: string) => {
    if (!user) {
      setIsAuthModalOpen(true);
      return;
    }
    
    likeMutation.mutate(vacationId);
  };

  const handleUnlike = (vacationId: string) => {
    if (!user) return;
    unlikeMutation.mutate(vacationId);
  };

  const handleAddVacation = () => {
    setEditingVacation(null);
    setIsVacationFormOpen(true);
  };

  const handleEditVacation = (vacationId: string) => {
    setEditingVacation(vacationId);
    setIsVacationFormOpen(true);
  };

  const handleDeleteVacation = (vacationId: string) => {
    deleteMutation.mutate(vacationId);
  };

  const handleVacationFormSubmit = (data: any) => {
    const formData = new FormData();
    formData.append('destination', data.destination);
    formData.append('country', data.country);
    formData.append('description', data.description);
    formData.append('price', data.price.toString());
    formData.append('startDate', data.startDate);
    formData.append('endDate', data.endDate);
    
    if (data.image) {
      formData.append('image', data.image);
    }

    if (editingVacation) {
      updateMutation.mutate({ id: editingVacation, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const getEditingVacationData = () => {
    if (!editingVacation) return undefined;
    return vacations.find((v: Vacation) => v.id === editingVacation);
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-2"></div>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header
        isLoggedIn={!!user}
        userName={user ? `${user.firstName} ${user.lastName}` : undefined}
        userRole={user?.role.toLowerCase() as 'admin' | 'user'}
        onLogin={handleLogin}
        onLogout={handleLogout}
        onAddVacation={handleAddVacation}
        isDarkMode={theme === 'dark'}
        onThemeToggle={toggleTheme}
      />

      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">
            Discover Your Perfect Vacation
          </h1>
          <p className="text-muted-foreground">
            Explore amazing destinations and plan your next adventure
          </p>
        </div>

        {vacationsLoading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading vacations...</p>
          </div>
        ) : (
          <VacationGrid
            vacations={vacations}
            isAdmin={user?.role === 'Admin'}
            onLike={handleLike}
            onUnlike={handleUnlike}
            onEdit={handleEditVacation}
            onDelete={handleDeleteVacation}
          />
        )}
      </main>

      {/* Auth Modal */}
      <Dialog open={isAuthModalOpen} onOpenChange={setIsAuthModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>
              {isLoginMode ? 'Sign In' : 'Create Account'}
            </DialogTitle>
          </DialogHeader>
          <AuthForm
            isLogin={isLoginMode}
            onSubmit={handleAuthSubmit}
            onToggleMode={() => setIsLoginMode(!isLoginMode)}
          />
        </DialogContent>
      </Dialog>

      {/* Vacation Form Modal */}
      <Dialog open={isVacationFormOpen} onOpenChange={setIsVacationFormOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingVacation ? 'Edit Vacation' : 'Add New Vacation'}
            </DialogTitle>
          </DialogHeader>
          <VacationForm
            mode={editingVacation ? 'edit' : 'add'}
            initialData={getEditingVacationData()}
            onSubmit={handleVacationFormSubmit}
            onCancel={() => {
              setIsVacationFormOpen(false);
              setEditingVacation(null);
            }}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}