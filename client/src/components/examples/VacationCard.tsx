import VacationCard from '../VacationCard';
import tropicalBeach from '@assets/generated_images/Tropical_beach_vacation_destination_463faebc.png';

export default function VacationCardExample() {
  return (
    <div className="p-4 max-w-sm">
      <VacationCard
        id="1"
        destination="Maldives Paradise"
        country="Maldives"
        description="Experience luxury overwater bungalows with crystal clear waters and pristine beaches"
        price={2850}
        startDate="2024-12-15"
        endDate="2024-12-22"
        imageUrl={tropicalBeach}
        likesCount={24}
        isLiked={false}
        isAdmin={false}
        onLike={(id) => console.log('Liked vacation:', id)}
        onUnlike={(id) => console.log('Unliked vacation:', id)}
      />
    </div>
  );
}