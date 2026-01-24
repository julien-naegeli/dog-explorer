import { notFound } from 'next/navigation';
import { 
  getUnifiedBreedBySlug, 
  getSimilarUnifiedBreeds,
  getBreedsByNames,
  type ParentBreedInfo 
} from '@/db/queries/unified-breeds';
import BreedDetail from './BreedDetail';

interface PageProps {
  params: Promise<{
    slug: string;
  }>;
}

export default async function BreedDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const breed = await getUnifiedBreedBySlug(slug);
  
  if (!breed) {
    notFound();
  }
  
  // Fetch similar breeds and parent breed data in parallel
  const [similarBreeds, parentBreedData] = await Promise.all([
    getSimilarUnifiedBreeds(slug, 6),
    breed.is_mix_breed && breed.parent_breeds?.length 
      ? getBreedsByNames(breed.parent_breeds)
      : Promise.resolve([] as ParentBreedInfo[])
  ]);
  
  return <BreedDetail breed={breed} similarBreeds={similarBreeds} parentBreedData={parentBreedData} />;
}

// Generate metadata for SEO
export async function generateMetadata({ params }: PageProps) {
  const { slug } = await params;
  const breed = await getUnifiedBreedBySlug(slug);
  
  if (!breed) {
    return {
      title: 'Breed Not Found'
    };
  }
  
  return {
    title: `${breed.canonical_name} Dog Breed | Dog Explorer`,
    description: breed.description_short || `Learn about the ${breed.canonical_name} dog breed including exercise needs, grooming requirements, temperament, and health information.`,
  };
}
