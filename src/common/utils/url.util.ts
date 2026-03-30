export const getFullImageUrl = (path: string | null): string | null => {
  if (!path) return null;
  if (path.startsWith('http')) return path; // Jika sudah URL lengkap, abaikan

  const driver = process.env.STORAGE_DRIVER || 'local';

  if (driver === 'cloud') {
    const cloudUrl = process.env.CLOUD_STORAGE_URL?.replace(/\/$/, '');
    return `${cloudUrl}/${path.replace(/^\//, '')}`;
  }

  // Fallback ke Local Storage
  const baseUrl =
    process.env.APP_URL?.replace(/\/$/, '') || 'http://localhost:3000';
  return `${baseUrl}/public/${path.replace(/^\//, '')}`;
};
