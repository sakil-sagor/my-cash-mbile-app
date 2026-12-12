import { apiClient } from '@/services/api/client';
import { endpoints } from '@/services/api/endpoints';
import type { ApiSuccessResponse, UserProfileDto } from '@/types/api.types';

export interface UpdateProfileInput {
  name: string;
}

export interface ChangePasswordInput {
  currentPassword?: string;
  newPassword: string;
}

export async function updateProfileApi(
  input: UpdateProfileInput,
): Promise<UserProfileDto> {
  const response = await apiClient.patch<ApiSuccessResponse<UserProfileDto>>(
    endpoints.users.updateMe,
    input,
  );
  return response.data.data;
}

export async function changePasswordApi(
  input: ChangePasswordInput,
): Promise<void> {
  await apiClient.post<ApiSuccessResponse<{ message: string }>>(
    endpoints.auth.changePassword,
    input,
  );
}
