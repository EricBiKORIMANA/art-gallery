import axios from 'axios';

const http = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '',
  validateStatus: () => true,
});

function authHeader() {
  try {
    const t = JSON.parse(localStorage.getItem('agms.session'))?.token;
    return t && t !== 'local-demo' ? { Authorization: `Bearer ${t}` } : {};
  } catch (e) {
    return {};
  }
}

export async function call(method, url, data, params) {
  try {
    const r = await http.request({ method, url, data, params, headers: authHeader() });
    if (r.status === 401 && !String(url).includes('/api/auth/login')) {
      window.dispatchEvent(new Event('auth:expired'));
    }
    return { status: r.status, data: r.data };
  } catch (e) {
    return { status: 0, data: 'Cannot reach the API. Is the Spring Boot backend running on port 8000?' };
  }
}

export const API = {
  artStyles: 'art-styles',
  halls: 'exhibition-halls',
  curators: 'curators',
  artists: 'artists',
  bookings: 'exhibition-bookings',
  users: 'users',
  artworks: 'displayed-artworks',
  unusedStyles: '/api/art-styles/unused',
  freeHalls: '/api/exhibition-halls/free',
  curatorsByStyle: '/api/curators/by-art-style',
  artistsByLastName: '/api/artists/by-last-name',
  artistsOfCurator: (id) => `/api/artists/of-curator/${id}`,
  curatorAddStyle: (cid, sid) => `/api/curators/${cid}/art-styles/${sid}`,
  curatorMoveHall: (cid) => `/api/curators/${cid}/exhibition-hall`,
  bookingsByStatus: '/api/exhibition-bookings/by-status',
  bookingsBetween: '/api/exhibition-bookings/between',
  bookingStatus: (id) => `/api/exhibition-bookings/${id}/status`,
  bookingStats: '/api/exhibition-bookings/stats/by-status',
  cancelDay: '/api/exhibition-bookings/cancel-day',
  bookingsPage: '/api/exhibition-bookings/page',
  artworkSave: '/api/displayed-artworks/save',
  artworksOfArtist: (code) => `/api/displayed-artworks/artist/${code}`,
  artworkDelete: (id) => `/api/displayed-artworks/delete/${id}`,
  dashboard: '/api/dashboard/summary',
};

export function messageOf(res) {
  const d = res.data;
  if (typeof d === 'string' && d.trim()) return d;
  if (res.status >= 200 && res.status < 300) return 'Operation successful';
  if (d && typeof d === 'object') return d.message || d.error || `Request failed (${res.status})`;
  return `Request failed (${res.status})`;
}

export const money = (n) => `${Number(n || 0).toLocaleString('en-US')} RWF`;
export const personName = (p) => (p ? `${p.firstName} ${p.lastName}` : '-');
export const today = () => new Date().toISOString().slice(0, 10);
