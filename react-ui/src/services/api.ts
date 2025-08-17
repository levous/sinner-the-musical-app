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

export const uploadPhoto = async (data: FormData) => {
  const token = await auth().currentUser?.getIdToken();

  console.log('Uploading photo with FormData:', data);
  console.log('Authorization token exists:', !!token);
  
  try {
    const response = await fetch('http://127.0.0.1:5001/sinnerthemusical/us-central1/api/photos/upload', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        // Don't set Content-Type - let React Native set it with boundary
      },
      body: data,
    });
    
    console.log('Response status:', response.status);
    console.log('Response headers:', response.headers);
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error('Upload error response:', errorText);
      throw new Error(`Upload failed: ${response.status} ${errorText}`);
    }
    
    return response.json();
  } catch (error) {
    console.error('Upload fetch error:', error);
    throw error;
  }
};

export const uploadPhotoBase64 = async (imageData: string, caption: string, fileName?: string, mimeType?: string) => {
  const token = await auth().currentUser?.getIdToken();

  console.log('Uploading photo with base64 data');
  console.log('Authorization token exists:', !!token);
  console.log('Image data length:', imageData.length);
  
  try {
    const response = await fetch('http://127.0.0.1:5001/sinnerthemusical/us-central1/api/photos/upload-base64', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        imageData,
        caption,
        fileName,
        mimeType
      }),
    });
    
    console.log('Response status:', response.status);
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error('Upload error response:', errorText);
      throw new Error(`Upload failed: ${response.status} ${errorText}`);
    }
    
    return response.json();
  } catch (error) {
    console.error('Upload fetch error:', error);
    throw error;
  }
};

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