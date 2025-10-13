// Simple music search service using iTunes Search API
// Docs: https://developer.apple.com/library/archive/documentation/AudioVideo/Conceptual/iTuneSearchAPI/index.html

const BASE_URL = 'https://itunes.apple.com/search';

export const searchTracks = async (term, limit = 25) => {
  if (!term || term.trim() === '') return [];
  const url = `${BASE_URL}?term=${encodeURIComponent(term)}&entity=song&limit=${limit}`;

  const res = await fetch(url);
  if (!res.ok) throw new Error(`iTunes API error ${res.status}`);
  const data = await res.json();
  // data.results is an array of track objects; return as-is
  return Array.isArray(data.results) ? data.results : [];
};

export default { searchTracks };
