import axios from 'axios';
import auth from '@react-native-firebase/auth';

const usersApi = axios.create({
  baseURL: 'http://localhost:5001/sinner-the-musical/us-central1/users',
});

const photosApi = axios.create({
  baseURL: 'http://localhost:5001/sinner-the-musical/us-central1/photos',
});

const apis = [usersApi, photosApi];

apis.forEach(api => {
  api.interceptors.request.use(async (config) => {
    const token = await auth().currentUser?.getIdToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  });
});

export const getUserProfile = () => usersApi.get('/profile');

export const updateUserProfile = (data: any) => usersApi.put('/profile', data);

export const getPublicUserProfile = (userId: string) => usersApi.get(`/${userId}`);

export const uploadPhoto = (data: FormData) => photosApi.post('/', data, {
  headers: {
    'Content-Type': 'multipart/form-data',
  },
});

export const getUserPhotos = () => photosApi.get('/');

export const getAllPublicPhotos = () => photosApi.get('/all');

export const getPhotoDetails = (photoId: string) => photosApi.get(`/${photoId}`);

export const updatePhotoCaption = (photoId: string, caption: string) => photosApi.put(`/${photoId}`, { caption });

export const deletePhoto = (photoId: string) => photosApi.delete(`/${photoId}`);