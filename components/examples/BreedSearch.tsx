/**
 * Example React component showing how to query breeds from the frontend
 */

'use client';

import { useState, useEffect } from 'react';

interface Breed {
  id: number;
  slug: string;
  name: string;
  size: string;
  exercise: number;
  grooming: number;
  trainability: number;
  breed_group: string;
  confidence_score: number;
}

interface SearchFilters {
  size: string[];
  exercise: [number, number];
  search: string;
}

export default function BreedSearch() {
  const [breeds, setBreeds] = useState<Breed[]>([]);
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState<SearchFilters>({
    size: [],
    exercise: [1, 5],
    search: ''
  });

  // Search function
  const searchBreeds = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      
      if (filters.size.length > 0) {
        params.set('size', filters.size.join(','));
      }
      
      if (filters.exercise[0] !== 1 || filters.exercise[1] !== 5) {
        params.set('exercise', `${filters.exercise[0]},${filters.exercise[1]}`);
      }
      
      if (filters.search) {
        params.set('search', filters.search);
      }
      
      const response = await fetch(`/api/breeds?${params.toString()}`);
      const data = await response.json();
      
      setBreeds(data.breeds || []);
    } catch (error) {
      console.error('Error searching breeds:', error);
    } finally {
      setLoading(false);
    }
  };

  // Load breeds on component mount
  useEffect(() => {
    searchBreeds();
  }, []);

  // Handle form submission
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    searchBreeds();
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-6">Dog Breed Search</h1>
      
      {/* Search Form */}
      <form onSubmit={handleSearch} className="bg-white p-6 rounded-lg shadow-md mb-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          
          {/* Text Search */}
          <div>
            <label className="block text-sm font-medium mb-2">Search by name</label>
            <input
              type="text"
              value={filters.search}
              onChange={(e) => setFilters({...filters, search: e.target.value})}
              placeholder="e.g., Golden Retriever"
              className="w-full p-2 border border-gray-300 rounded-md"
            />
          </div>
          
          {/* Size Filter */}
          <div>
            <label className="block text-sm font-medium mb-2">Size</label>
            <select
              multiple
              value={filters.size}
              onChange={(e) => {
                const values = Array.from(e.target.selectedOptions, option => option.value);
                setFilters({...filters, size: values});
              }}
              className="w-full p-2 border border-gray-300 rounded-md"
            >
              <option value="toy">Toy</option>
              <option value="small">Small</option>
              <option value="medium">Medium</option>
              <option value="large">Large</option>
              <option value="giant">Giant</option>
            </select>
          </div>
          
          {/* Exercise Level */}
          <div>
            <label className="block text-sm font-medium mb-2">
              Exercise Level: {filters.exercise[0]} - {filters.exercise[1]}
            </label>
            <div className="space-y-2">
              <input
                type="range"
                min="1"
                max="5"
                value={filters.exercise[0]}
                onChange={(e) => setFilters({
                  ...filters,
                  exercise: [Number(e.target.value), filters.exercise[1]]
                })}
                className="w-full"
              />
              <input
                type="range"
                min="1"
                max="5"
                value={filters.exercise[1]}
                onChange={(e) => setFilters({
                  ...filters,
                  exercise: [filters.exercise[0], Number(e.target.value)]
                })}
                className="w-full"
              />
            </div>
          </div>
        </div>
        
        <button
          type="submit"
          disabled={loading}
          className="mt-4 px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
        >
          {loading ? 'Searching...' : 'Search Breeds'}
        </button>
      </form>
      
      {/* Results */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {breeds.map((breed) => (
          <div key={breed.id} className="bg-white p-4 rounded-lg shadow-md">
            <h3 className="text-lg font-semibold mb-2">{breed.name}</h3>
            <div className="space-y-1 text-sm text-gray-600">
              <p><span className="font-medium">Size:</span> {breed.size}</p>
              <p><span className="font-medium">Exercise Level:</span> {breed.exercise}/5</p>
              <p><span className="font-medium">Grooming:</span> {breed.grooming}/5</p>
              <p><span className="font-medium">Trainability:</span> {breed.trainability}/5</p>
              <p><span className="font-medium">Group:</span> {breed.breed_group}</p>
              <p><span className="font-medium">Confidence:</span> {Math.round(breed.confidence_score * 100)}%</p>
            </div>
            <a
              href={`/breeds/${breed.slug}`}
              className="mt-3 inline-block px-4 py-2 bg-green-600 text-white text-sm rounded hover:bg-green-700"
            >
              View Details
            </a>
          </div>
        ))}
      </div>
      
      {breeds.length === 0 && !loading && (
        <div className="text-center py-8 text-gray-500">
          No breeds found. Try adjusting your search criteria.
        </div>
      )}
    </div>
  );
}

/* 
Usage in a Next.js page:

// app/search/page.tsx
import BreedSearch from '@/components/examples/BreedSearch';

export default function SearchPage() {
  return <BreedSearch />;
}
*/


