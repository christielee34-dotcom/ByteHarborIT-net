export const BLOG_BASE_PATH = '/blog';

export const PAGE_SIZE = 12;

export const SITE_NAME = 'ByteHarbor';

export const REVALIDATE_SECONDS = 3600;

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? 'https://byteharborit.net').replace(
  /\/+$/,
  '',
);
