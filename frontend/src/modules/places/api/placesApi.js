import apiClient from '../../../api/client';

/** Mirrors UploadPlaceImageRequest on the backend (JPEG/PNG/WebP, max 5 MB). */
export const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

const placePath = (slug) => `/places/${encodeURIComponent(slug)}`;

/** Public venue detail. Pass both lat and lng to receive distance_km. */
export async function getPlace(slug, { lat, lng } = {}) {
  const params = {};
  if (Number.isFinite(lat) && Number.isFinite(lng)) {
    params.lat = lat;
    params.lng = lng;
  }
  const { data } = await apiClient.get(placePath(slug), { params });
  return data.data;
}

export async function createPlace(payload) {
  const { data } = await apiClient.post('/places', payload);
  return data.data;
}

export async function updatePlace(slug, payload) {
  const { data } = await apiClient.put(placePath(slug), payload);
  return data.data;
}

/**
 * @param {Array<{day_of_week: number, is_closed: boolean, opens_at: string|null, closes_at: string|null}>} hours
 *   Exactly 7 entries, day_of_week 0 = Sunday ... 6 = Saturday.
 */
export async function updateHours(slug, hours) {
  const { data } = await apiClient.put(`${placePath(slug)}/hours`, { hours });
  return { hours: data.data, meta: data.meta };
}

export async function createMenuSection(slug, payload) {
  const { data } = await apiClient.post(`${placePath(slug)}/menu-sections`, payload);
  return data.data;
}

export async function createMenuItem(slug, payload) {
  const { data } = await apiClient.post(`${placePath(slug)}/menu-items`, payload);
  return data.data;
}

export async function updateMenuItem(slug, itemId, payload) {
  const { data } = await apiClient.put(`${placePath(slug)}/menu-items/${itemId}`, payload);
  return data.data;
}

export async function uploadPlaceImage(slug, file, { isCover = false, displayOrder } = {}) {
  const form = new FormData();
  form.append('image', file);
  form.append('is_cover', isCover ? '1' : '0');
  if (Number.isInteger(displayOrder)) form.append('display_order', String(displayOrder));

  // Overrides the client's JSON default so axios sends real multipart data
  // (the browser then adds the boundary itself).
  const { data } = await apiClient.post(`${placePath(slug)}/images`, form, {
    headers: { 'Content-Type': 'multipart/form-data' },
    timeout: 60000,
  });
  return data.data;
}
