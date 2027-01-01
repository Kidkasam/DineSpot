import apiClient from '../../../api/client';

/**
 * Search active dining venues with PostGIS radius/k-NN and multi-filters.
 * Returns { data: Place[], meta, links }.
 */
export async function searchPlaces(params = {}) {
  const cleaned = {};
  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null || value === '' || value === false) return;
    cleaned[key] = value;
  });

  const { data } = await apiClient.get('/discovery/search', { params: cleaned });
  return {
    data: Array.isArray(data?.data) ? data.data : [],
    meta: data?.meta ?? null,
    links: data?.links ?? null,
  };
}

/**
 * Autocomplete venue names and menu items.
 */
export async function getSuggestions({ q, lat, lng, limit = 8 }) {
  const params = { q, limit };
  if (Number.isFinite(lat) && Number.isFinite(lng)) {
    params.lat = lat;
    params.lng = lng;
  }
  const { data } = await apiClient.get('/discovery/suggestions', { params });
  return Array.isArray(data?.data) ? data.data : [];
}

/**
 * Fetch active root categories (with active children).
 */
export async function getCategories() {
  const { data } = await apiClient.get('/categories');
  return Array.isArray(data?.data) ? data.data : [];
}

/**
 * List the authenticated diner's saved bookmarks.
 */
export async function getBookmarks() {
  const { data } = await apiClient.get('/bookmarks');
  return Array.isArray(data?.data) ? data.data : [];
}

/**
 * Toggle bookmark state on a venue slug. Returns { bookmarked, place_slug }.
 */
export async function toggleBookmark(slug) {
  const { data } = await apiClient.post(`/places/${encodeURIComponent(slug)}/bookmark`);
  return data?.data;
}
