import { useState, useMemo } from "react";
import VacationCard from "./VacationCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search, Filter, SortAsc } from "lucide-react";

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

interface VacationGridProps {
  vacations: Vacation[];
  isAdmin?: boolean;
  onLike?: (id: string) => void;
  onUnlike?: (id: string) => void;
  onEdit?: (id: string) => void;
  onDelete?: (id: string) => void;
}

export default function VacationGrid({
  vacations,
  isAdmin = false,
  onLike,
  onUnlike,
  onEdit,
  onDelete
}: VacationGridProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState<'date' | 'price' | 'likes'>('date');

  const filteredAndSortedVacations = useMemo(() => {
    let filtered = vacations.filter(vacation =>
      vacation.destination.toLowerCase().includes(searchTerm.toLowerCase()) ||
      vacation.country.toLowerCase().includes(searchTerm.toLowerCase()) ||
      vacation.description.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return filtered.sort((a, b) => {
      switch (sortBy) {
        case 'date':
          return new Date(a.startDate).getTime() - new Date(b.startDate).getTime();
        case 'price':
          return a.price - b.price;
        case 'likes':
          return b.likesCount - a.likesCount;
        default:
          return 0;
      }
    });
  }, [vacations, searchTerm, sortBy]);

  const handleSearch = (value: string) => {
    setSearchTerm(value);
    console.log('Search term changed:', value);
  };

  const handleSort = (sort: 'date' | 'price' | 'likes') => {
    setSortBy(sort);
    console.log('Sort changed:', sort);
  };

  return (
    <div className="space-y-6">
      {/* Search and Filter Section */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search destinations, countries..."
            value={searchTerm}
            onChange={(e) => handleSearch(e.target.value)}
            className="pl-10"
            data-testid="input-search"
          />
        </div>

        <div className="flex items-center gap-2">
          <SortAsc className="w-4 h-4 text-muted-foreground" />
          <div className="flex gap-1">
            <Button
              variant={sortBy === 'date' ? 'default' : 'outline'}
              size="sm"
              onClick={() => handleSort('date')}
              data-testid="button-sort-date"
            >
              Date
            </Button>
            <Button
              variant={sortBy === 'price' ? 'default' : 'outline'}
              size="sm"
              onClick={() => handleSort('price')}
              data-testid="button-sort-price"
            >
              Price
            </Button>
            <Button
              variant={sortBy === 'likes' ? 'default' : 'outline'}
              size="sm"
              onClick={() => handleSort('likes')}
              data-testid="button-sort-likes"
            >
              Likes
            </Button>
          </div>
        </div>
      </div>

      {/* Results Count */}
      <div className="flex items-center justify-between">
        <Badge variant="secondary" data-testid="text-results-count">
          {filteredAndSortedVacations.length} vacation{filteredAndSortedVacations.length !== 1 ? 's' : ''} found
        </Badge>
      </div>

      {/* Vacation Cards Grid */}
      {filteredAndSortedVacations.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-muted-foreground">
            <Search className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <h3 className="text-lg font-medium mb-2">No vacations found</h3>
            <p>Try adjusting your search terms or filters</p>
          </div>
        </div>
      ) : (
        <div 
          className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6"
          data-testid="grid-vacations"
        >
          {filteredAndSortedVacations.map((vacation) => (
            <VacationCard
              key={vacation.id}
              {...vacation}
              isAdmin={isAdmin}
              onLike={onLike}
              onUnlike={onUnlike}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
}