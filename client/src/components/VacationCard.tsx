import { Heart, Edit, Trash2, Calendar, MapPin, DollarSign } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface VacationCardProps {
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
  isAdmin: boolean;
  onLike?: (id: string) => void;
  onUnlike?: (id: string) => void;
  onEdit?: (id: string) => void;
  onDelete?: (id: string) => void;
}

export default function VacationCard({
  id,
  destination,
  country,
  description,
  price,
  startDate,
  endDate,
  imageUrl,
  likesCount,
  isLiked,
  isAdmin,
  onLike,
  onUnlike,
  onEdit,
  onDelete,
}: VacationCardProps) {
  const handleLikeToggle = () => {
    if (isLiked) {
      onUnlike?.(id);
    } else {
      onLike?.(id);
    }
  };

  const handleEdit = () => {
    console.log('Edit vacation triggered:', id);
    onEdit?.(id);
  };

  const handleDelete = () => {
    if (window.confirm('Are you sure you want to delete this vacation?')) {
      console.log('Delete vacation triggered:', id);
      onDelete?.(id);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  return (
    <Card className="w-full max-w-sm mx-auto hover-elevate" data-testid={`card-vacation-${id}`}>
      <CardHeader className="p-0">
        <div className="relative">
          <img 
            src={imageUrl} 
            alt={`${destination}, ${country}`}
            className="w-full h-48 object-cover rounded-t-md"
            data-testid={`img-vacation-${id}`}
          />
          <div className="absolute top-2 right-2">
            <Badge variant="secondary" className="bg-background/80 backdrop-blur-sm">
              {country}
            </Badge>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="p-4">
        <div className="space-y-3">
          <div>
            <h3 className="text-lg font-semibold text-foreground" data-testid={`text-destination-${id}`}>
              {destination}
            </h3>
            <p className="text-sm text-muted-foreground line-clamp-2">
              {description}
            </p>
          </div>

          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <div className="flex items-center gap-1">
              <Calendar className="w-4 h-4" />
              <span>{formatDate(startDate)}</span>
            </div>
            <div className="flex items-center gap-1">
              <MapPin className="w-4 h-4" />
              <span>to {formatDate(endDate)}</span>
            </div>
          </div>

          <div className="flex items-center justify-between pt-2">
            <div className="flex items-center gap-1">
              <DollarSign className="w-4 h-4 text-accent" />
              <span className="text-lg font-semibold text-accent" data-testid={`text-price-${id}`}>
                ${price.toLocaleString()}
              </span>
            </div>

            <div className="flex items-center gap-2">
              {!isAdmin && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleLikeToggle}
                  className="flex items-center gap-1"
                  data-testid={`button-like-${id}`}
                >
                  <Heart 
                    className={`w-4 h-4 ${isLiked ? 'fill-red-500 text-red-500' : 'text-muted-foreground'}`} 
                  />
                  <span className="text-sm" data-testid={`text-likes-${id}`}>{likesCount}</span>
                </Button>
              )}

              {isAdmin && (
                <div className="flex items-center gap-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={handleEdit}
                    data-testid={`button-edit-${id}`}
                  >
                    <Edit className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={handleDelete}
                    data-testid={`button-delete-${id}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}