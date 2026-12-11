import { apiClient } from '@/services/api/client';
import { endpoints } from '@/services/api/endpoints';
import type {
  ApiSuccessResponse,
  CategoryDto,
  CategoryType,
  CreateCategoryDto,
  UpdateCategoryDto,
} from '@/types/api.types';

export async function listCategoriesApi(
  type?: CategoryType,
): Promise<CategoryDto[]> {
  const response = await apiClient.get<ApiSuccessResponse<CategoryDto[]>>(
    endpoints.categories.list,
    { params: type ? { type } : undefined },
  );
  return response.data.data;
}

export async function getCategoryApi(id: string): Promise<CategoryDto> {
  const response = await apiClient.get<ApiSuccessResponse<CategoryDto>>(
    endpoints.categories.detail(id),
  );
  return response.data.data;
}

export async function createCategoryApi(
  input: CreateCategoryDto,
): Promise<CategoryDto> {
  const response = await apiClient.post<ApiSuccessResponse<CategoryDto>>(
    endpoints.categories.create,
    input,
  );
  return response.data.data;
}

export async function updateCategoryApi(
  id: string,
  input: UpdateCategoryDto,
): Promise<CategoryDto> {
  const response = await apiClient.patch<ApiSuccessResponse<CategoryDto>>(
    endpoints.categories.update(id),
    input,
  );
  return response.data.data;
}

export async function deleteCategoryApi(id: string): Promise<void> {
  await apiClient.delete<ApiSuccessResponse<null>>(endpoints.categories.delete(id));
}
