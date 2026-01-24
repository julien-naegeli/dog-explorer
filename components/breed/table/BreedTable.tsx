"use client";

import { useRouter } from "next/navigation";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from "lucide-react";
import { useCallback, useState, memo } from "react";
import Image from "next/image";

interface BreedData {
  id: number;
  name: string;
  slug: string;
  size: string | null;
  exercise: number | null;
  shedding: number | null;
  grooming: number | null;
  trainability: number | null;
  coat_length: string | null;
  life_expectancy_min: number | null;
  life_expectancy_max: number | null;
  images: string | null;
}

interface BreedTableProps {
  breeds: BreedData[];
  totalCount: number;
  currentPage: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  isLoading?: boolean;
}

const formatLifespan = (min: number | null, max: number | null) => {
  if (!min || !max) return 'Unknown';
  return `${min}–${max} yrs`;
};

const formatRating = (rating: number | null) => {
  if (!rating) return '—';
  return `${rating}/5`;
};

const getFirstImage = (images: string | null) => {
  if (!images) return null;
  try {
    const imageArray = JSON.parse(images);
    if (!Array.isArray(imageArray) || imageArray.length === 0) return null;
    
    // Skip placeholder/default images and find the first valid breed image
    const validImage = imageArray.find(url => 
      url && 
      !url.includes('og-wag-') && // Skip WagWalking default images
      !url.includes('placeholder') &&
      !url.includes('default')
    );
    
    return validImage || imageArray[0]; // Fallback to first image if no valid one found
  } catch {
    return null;
  }
};

// Memoized component for breed image with fallback
const BreedImage = memo(({ breed }: { breed: BreedData }) => {
  const [imageError, setImageError] = useState(false);
  const [imageLoading, setImageLoading] = useState(true);
  const imageUrl = getFirstImage(breed.images);

  if (!imageUrl || imageError) {
    return (
      <div className="w-12 h-12 bg-muted rounded-md flex items-center justify-center text-xs text-muted-foreground">
        🐕
      </div>
    );
  }

  return (
    <div className="w-12 h-12 relative rounded-md overflow-hidden bg-muted">
      <Image
        src={imageUrl}
        alt={`${breed.name} dog breed`}
        fill
        sizes="48px"
        className="object-cover"
        onError={() => setImageError(true)}
        onLoad={() => setImageLoading(false)}
      />
      {imageLoading && (
        <div className="absolute inset-0 flex items-center justify-center bg-muted">
          <div className="w-3 h-3 border border-muted-foreground border-t-transparent rounded-full animate-spin" />
        </div>
      )}
    </div>
  );
});

BreedImage.displayName = 'BreedImage';

export default function BreedTable({ 
  breeds, 
  totalCount, 
  currentPage, 
  pageSize, 
  onPageChange, 
  isLoading = false 
}: BreedTableProps) {
  const router = useRouter();
  const totalPages = Math.ceil(totalCount / pageSize);
  const startItem = (currentPage - 1) * pageSize + 1;
  const endItem = Math.min(currentPage * pageSize, totalCount);

  const onKeyNavigate = useCallback(
    (slug: string) => (event: React.KeyboardEvent<HTMLTableRowElement>) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        router.push(`/breeds/${slug}`);
      }
    },
    [router],
  );

  return (
    <div className="space-y-4">
      {/* Results Summary */}
      <div className="flex items-center justify-between text-sm text-muted-foreground">
        <div>
          Showing {startItem.toLocaleString()}–{endItem.toLocaleString()} of {totalCount.toLocaleString()} breeds
        </div>
        {isLoading && <Badge variant="outline">Loading...</Badge>}
      </div>

      {/* Table */}
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[80px]">Image</TableHead>
              <TableHead className="w-[200px]">Name</TableHead>
              <TableHead>Size</TableHead>
              <TableHead className="text-center">Exercise</TableHead>
              <TableHead className="text-center">Shedding</TableHead>
              <TableHead className="text-center">Grooming</TableHead>
              <TableHead className="text-center">Trainability</TableHead>
              <TableHead>Coat</TableHead>
              <TableHead>Lifespan</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {breeds.length === 0 ? (
              <TableRow>
                <TableCell colSpan={9} className="text-center text-muted-foreground py-8">
                  {isLoading ? 'Loading breeds...' : 'No breeds found matching your criteria.'}
                </TableCell>
              </TableRow>
            ) : (
              breeds.map((breed) => (
                <TableRow
                  key={breed.id}
                  tabIndex={0}
                  role="link"
                  aria-label={`View ${breed.name}`}
                  className="cursor-pointer hover:bg-muted/50"
                  onClick={() => router.push(`/breeds/${breed.slug}`)}
                  onKeyDown={onKeyNavigate(breed.slug)}
                >
                  <TableCell>
                    <BreedImage breed={breed} />
                  </TableCell>
                  <TableCell className="font-medium">{breed.name}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className="capitalize">
                      {breed.size || 'Unknown'}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-center">{formatRating(breed.exercise)}</TableCell>
                  <TableCell className="text-center">{formatRating(breed.shedding)}</TableCell>
                  <TableCell className="text-center">{formatRating(breed.grooming)}</TableCell>
                  <TableCell className="text-center">{formatRating(breed.trainability)}</TableCell>
                  <TableCell className="capitalize">{breed.coat_length || 'Unknown'}</TableCell>
                  <TableCell>{formatLifespan(breed.life_expectancy_min, breed.life_expectancy_max)}</TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <nav 
          className="flex items-center justify-between"
          aria-label="Breed table pagination"
        >
          <div className="text-sm text-muted-foreground">
            Page {currentPage} of {totalPages}
          </div>
          
          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => onPageChange(1)}
              disabled={currentPage === 1 || isLoading}
              aria-label="Go to first page"
            >
              <ChevronsLeft className="h-4 w-4" aria-hidden="true" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => onPageChange(currentPage - 1)}
              disabled={currentPage === 1 || isLoading}
              aria-label="Go to previous page"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </Button>
            
            {/* Page Numbers */}
            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
              const pageNum = Math.max(1, Math.min(
                totalPages - 4,
                currentPage - 2
              )) + i;
              
              if (pageNum > totalPages) return null;
              
              return (
                <Button
                  key={pageNum}
                  variant={pageNum === currentPage ? "default" : "outline"}
                  size="sm"
                  onClick={() => onPageChange(pageNum)}
                  disabled={isLoading}
                  aria-label={`Go to page ${pageNum}`}
                  aria-current={pageNum === currentPage ? "page" : undefined}
                >
                  {pageNum}
                </Button>
              );
            })}
            
            <Button
              variant="outline"
              size="sm"
              onClick={() => onPageChange(currentPage + 1)}
              disabled={currentPage === totalPages || isLoading}
              aria-label="Go to next page"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => onPageChange(totalPages)}
              disabled={currentPage === totalPages || isLoading}
              aria-label="Go to last page"
            >
              <ChevronsRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
        </nav>
      )}
    </div>
  );
}
