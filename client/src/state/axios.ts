import axios, { AxiosInstance } from 'axios';

const BASE_URL: string = `${import.meta.env.VITE_API_BASE_URL}`;

const axiosInstance: AxiosInstance = axios.create({
  baseURL: BASE_URL
});

export default axiosInstance;

export const axiosPrivate: AxiosInstance = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
  withCredentials: true
});