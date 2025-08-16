import axios from 'axios';
import auth from '@react-native-firebase/auth';

const usersApi = axios.create({
  baseURL: 'http://127.0.0.1:5001/sinnerthemusical/us-central1/api/users',
});

const photosApi = axios.create({
  baseURL: 'http://127.0.0.1:5001/sinnerthemusical/us-central1/api/photos',
});

const apis = [usersApi, photosApi];

apis.forEach(api => {
  api.interceptors.request.use(async (config) => {
    const token = await auth().currentUser?.getIdToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    } else {
      console.log('No auth token available for API request');
    }
    return config;
  });
});

export const testApiCall = () => {
  const api = axios.create({
    baseURL: 'http://127.0.0.1:5001/sinnerthemusical/us-central1/api/'
  });
  const url = api.getUri({ url: '/health' });
  console.log('HEALTH Calling:', url);
  return api.get('/health');
}

export const testExternalCall = () => {
  const api = axios.create({
    baseURL: 'https://abp.io/support/questions/6922'
  });
  const url = api.getUri({ url: '/React-Native-Mobile-not-connecting-to-localhost' });
  console.log('External Calling:', url);
  return api.get('/React-Native-Mobile-not-connecting-to-localhost');
}
  

export const getUserProfile = () => usersApi.get('/profile');

export const updateUserProfile = (data: any) => usersApi.put('/profile', data);

export const getPublicUserProfile = (userId: string) => usersApi.get(`/${userId}`);

export const uploadPhoto = (data: FormData) => photosApi.post('/', data, {
  headers: {
    'Content-Type': 'multipart/form-data',
  },
});

export const getUserPhotos = () => photosApi.get('/');

export const getAllPublicPhotos = (page = 1) => photosApi.get('/all?page=' + page);

// export const getAllPublicPhotos = () => {
//   const url = photosApi.getUri({ url: '/all' });
//   console.log('Calling:', url);
//   return photosApi.get('/all');
// }

export const getPhotoDetails = (photoId: string) => photosApi.get(`/${photoId}`);

export const updatePhotoCaption = (photoId: string, caption: string) => photosApi.put(`/${photoId}`, { caption });

export const deletePhoto = (photoId: string) => photosApi.delete(`/${photoId}`);