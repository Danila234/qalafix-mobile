import axios from 'axios';
import * as SecureStore from 'expo-secure-store';

const API_URL = 'https://jsonplaceholder.typicode.com';

const api = axios.create({ baseURL: API_URL, timeout: 10000 });

api.interceptors.request.use(async (config) => {
  const token = await SecureStore.getItemAsync('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export default api;

export const mockReports = [
  { id: 1, title: 'Несанкционированный выброс мусора', address: 'ул. Толе би, 78', status: 'new', category: 'trash', lat: 43.238, lng: 76.889, date: '14 октября 2026' },
  { id: 2, title: 'Уличное освещение', address: 'ул. Назарбаева, 112', status: 'in_progress', category: 'lights', lat: 43.240, lng: 76.895, date: '13 октября 2026' },
  { id: 3, title: 'Глубокая яма на дороге', address: 'ул. Сатпаева, 33', status: 'resolved', category: 'roads', lat: 43.235, lng: 76.880, date: '10 октября 2026' },
  { id: 4, title: 'Сломанная скамейка', address: 'Алматы, парк', status: 'resolved', category: 'stops', lat: 43.245, lng: 76.900, date: '5 октября 2026' },
];

export const mockNotifications = [
  { id: 1, title: 'Ваше обращение «Сломанная скамейка» — решено', type: 'success', date: '2 мин назад' },
  { id: 2, title: 'Даулет Т. и ещё 11 человек поддержали ваше обращение', type: 'info', date: '5 мин назад' },
  { id: 3, title: 'Городские службы начали работу над обращением', type: 'warning', date: '1 ч назад' },
];