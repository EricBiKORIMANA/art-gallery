const VIEWS = ['dashboard', 'bookings', 'artworks', 'artists', 'curators', 'halls', 'artstyles'];

const MATRIX = {
  ADMIN: '*',
  CURATOR: new Set([
    ...VIEWS.filter((v) => v !== 'curators').map((v) => `view:${v}`),
    'create:bookings', 'edit:bookings',
    'booking:status', 'booking:cancelDay', 'artwork:write',
  ]),
  ARTIST: new Set(['view:dashboard', 'view:bookings', 'view:artworks', 'create:bookings', 'edit:bookings']),
};

export const can = (role, action) => {
  const m = MATRIX[role];
  return m === '*' || Boolean(m && m.has(action));
};

const ROUTE_VIEW = {
  '/': 'dashboard', '/bookings': 'bookings', '/artworks': 'artworks', '/artists': 'artists',
  '/curators': 'curators', '/halls': 'halls', '/art-styles': 'artstyles', '/users': 'users',
};

export const canOpen = (role, path) => {
  const v = ROUTE_VIEW[path];
  return Boolean(v) && can(role, `view:${v}`);
};

export const homeFor = (role) => (can(role, 'view:dashboard') ? '/' : '/bookings');
