import VacationGrid from '../VacationGrid';
import tropicalBeach from '@assets/generated_images/Tropical_beach_vacation_destination_463faebc.png';
import mountainResort from '@assets/generated_images/Mountain_resort_vacation_destination_372c1fff.png';
import europeanCity from '@assets/generated_images/European_city_vacation_destination_d8fea77c.png';
import safariDestination from '@assets/generated_images/Safari_vacation_destination_96c797c0.png';
import islandParadise from '@assets/generated_images/Island_paradise_vacation_destination_0555b32f.png';

export default function VacationGridExample() {
  //todo: remove mock functionality
  const mockVacations = [
    {
      id: '1',
      destination: 'Maldives Paradise',
      country: 'Maldives',
      description: 'Experience luxury overwater bungalows with crystal clear waters and pristine beaches',
      price: 2850,
      startDate: '2024-12-15',
      endDate: '2024-12-22',
      imageUrl: tropicalBeach,
      likesCount: 24,
      isLiked: false
    },
    {
      id: '2',
      destination: 'Alpine Retreat',
      country: 'Switzerland',
      description: 'Cozy mountain lodge with stunning Alpine views and world-class skiing',
      price: 1950,
      startDate: '2024-12-20',
      endDate: '2024-12-27',
      imageUrl: mountainResort,
      likesCount: 18,
      isLiked: true
    },
    {
      id: '3',
      destination: 'Historic Prague',
      country: 'Czech Republic',
      description: 'Explore medieval architecture and charming cobblestone streets in this romantic city',
      price: 850,
      startDate: '2024-11-10',
      endDate: '2024-11-17',
      imageUrl: europeanCity,
      likesCount: 12,
      isLiked: false
    },
    {
      id: '4',
      destination: 'African Safari',
      country: 'Kenya',
      description: 'Witness the Great Migration and experience luxury safari lodges in the Masai Mara',
      price: 3200,
      startDate: '2025-01-15',
      endDate: '2025-01-25',
      imageUrl: safariDestination,
      likesCount: 31,
      isLiked: true
    },
    {
      id: '5',
      destination: 'Tropical Island',
      country: 'Fiji',
      description: 'Private overwater villas with direct access to coral reefs and pristine lagoons',
      price: 2400,
      startDate: '2025-02-01',
      endDate: '2025-02-08',
      imageUrl: islandParadise,
      likesCount: 27,
      isLiked: false
    }
  ];

  return (
    <div className="p-6 bg-background min-h-screen">
      <VacationGrid
        vacations={mockVacations}
        isAdmin={false}
        onLike={(id) => console.log('Liked:', id)}
        onUnlike={(id) => console.log('Unliked:', id)}
        onEdit={(id) => console.log('Edit:', id)}
        onDelete={(id) => console.log('Delete:', id)}
      />
    </div>
  );
}