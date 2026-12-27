import { apiClient } from '@/services/api/client';
import { endpoints } from '@/services/api/endpoints';
import type { ApiSuccessResponse } from '@/types/api.types';

export interface GuestSessionDto {
  guestProfileId: string;
  displayName: string;
  displayNumber: number;
  guestCredential: string;
  status: string;
}

export interface GuestProfileDto {
  guestProfileId: string;
  displayName: string;
  displayNumber: number;
  status: string;
  createdAt: string;
}

export async function createGuestSessionApi(): Promise<GuestSessionDto> {
  const response = await apiClient.post<ApiSuccessResponse<GuestSessionDto>>(
    endpoints.guest.sessions,
    {},
    { _skipAuth: true },
  );
  return response.data.data;
}

export async function getGuestMeApi(): Promise<GuestProfileDto> {
  const response = await apiClient.get<ApiSuccessResponse<GuestProfileDto>>(
    endpoints.guest.me,
  );
  return response.data.data;
}
