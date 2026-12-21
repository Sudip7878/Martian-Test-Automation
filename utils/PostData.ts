export const postRoles = [
  {
    name: 'Martian Fan',
    loginEnvNames: {
      username: 'MARTIAN_FAN_USERNAME',
      password: 'MARTIAN_FAN_PASSWORD',
    },
    homeUrlEnvName: 'MARTIAN_FAN_HOME_URL',
    profilePath: '/martian/profile',
  },
  {
    name: 'Industry Worker',
    loginEnvNames: {
      username: 'INDUSTRY_WORKER_USERNAME',
      password: 'INDUSTRY_WORKER_PASSWORD',
    },
    homeUrlEnvName: 'INDUSTRY_WORKER_HOME_URL',
    profilePath: '/industry/profile',
  },
  {
    name: 'Vendor',
    loginEnvNames: {
      username: 'VENDOR_USERNAME',
      password: 'VENDOR_PASSWORD',
    },
    homeUrlEnvName: 'VENDOR_HOME_URL',
    profilePath: '/vendor/profile',
  },
] as const;

export const taggedPostData = {
  statusText: 'Trying tagged food post with a photo.',
  tagHandle: 'industry3',
  tagName: 'Priya Nair',
} as const;

export const postData = {
  photoStatusText:
    'Trying this delicious food and sharing a photo.',
  videoStatusText:
    'Trying this delicious food and sharing a short food video.',
  publishedTextPattern: /post published/i,
  media: {
    imageUrl:
      'https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=1200&q=80',
    imageName: 'food-photo.jpg',
    imageMimeType: 'image/jpeg',
    videoName: 'food-video.webm',
    videoMimeType: 'video/webm',
  },
} as const;
