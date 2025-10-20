
import { useQuery } from '@tanstack/react-query';
import { searchTracks } from './musicService';

export const useSearchTracks = (term) => {
  return useQuery({
    queryKey: ['search', term],
    queryFn: () => searchTracks(term),
    enabled: !!term, // Only run the query if the term is not empty
    // Remove select transform - iTunes API already returns correct format
  });
};
