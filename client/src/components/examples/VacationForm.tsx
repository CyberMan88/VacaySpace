import { useState } from 'react';
import VacationForm from '../VacationForm';

export default function VacationFormExample() {
  const [mode, setMode] = useState<'add' | 'edit'>('add');
  
  const mockEditData = {
    destination: 'Tropical Paradise',
    country: 'Maldives',
    description: 'Experience luxury overwater bungalows with crystal clear waters',
    price: 2850,
    startDate: '2024-12-15',
    endDate: '2024-12-22'
  };

  return (
    <div className="p-8 bg-background min-h-screen">
      <div className="mb-4 flex gap-2">
        <button 
          onClick={() => setMode('add')} 
          className={`px-3 py-1 rounded ${mode === 'add' ? 'bg-primary text-white' : 'bg-gray-200'}`}
        >
          Add Mode
        </button>
        <button 
          onClick={() => setMode('edit')} 
          className={`px-3 py-1 rounded ${mode === 'edit' ? 'bg-primary text-white' : 'bg-gray-200'}`}
        >
          Edit Mode
        </button>
      </div>
      
      <VacationForm
        mode={mode}
        initialData={mode === 'edit' ? mockEditData : undefined}
        onSubmit={(data) => console.log('Form submitted:', data)}
        onCancel={() => console.log('Form cancelled')}
      />
    </div>
  );
}