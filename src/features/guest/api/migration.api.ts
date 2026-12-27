import { apiClient } from '@/services/api/client';
import { endpoints } from '@/services/api/endpoints';
import type {
  ApiSuccessResponse,
  TransactionDto,
} from '@/types/api.types';

export type MigrationKeepChoice = 'EXISTING' | 'GUEST';

export interface MigrationChoiceDto {
  date: string;
  keep: MigrationKeepChoice;
}

export interface ConflictDatePreviewDto {
  date: string;
  existing: TransactionDto[];
  guest: TransactionDto[];
}

export interface CategoryMappingPreviewDto {
  guestCategoryId: string;
  action: 'REUSE' | 'TRANSFER';
  userCategoryId: string | null;
}

export interface MigrationPreviewDto {
  migrationId: string;
  snapshotVersion: string;
  guestProfileId: string;
  userId: string;
  case: 'NEW_ACCOUNT' | 'EXISTING_ACCOUNT';
  guestTransactionCount: number;
  registeredTransactionCount: number;
  nonConflictingDates: string[];
  conflictingDates: string[];
  conflictDates: ConflictDatePreviewDto[];
  autoMergeDates: string[];
  categoryMappings: CategoryMappingPreviewDto[];
  estimatedTransferCount: number;
  estimatedReplaceCount: number;
}

export interface MigrationConfirmResultDto {
  migrationId: string;
  status: 'COMPLETED';
  transferredTransactionCount: number;
  reusedCategoryCount: number;
  transferredCategoryCount: number;
}

export interface MigrationStatusDto {
  migrationId: string;
  status: string;
  snapshotVersion: string;
  conflictDates: string[];
  choices: MigrationChoiceDto[] | null;
  errorMessage: string | null;
  completedAt: string | null;
}

export async function previewGuestMigrationApi(): Promise<MigrationPreviewDto> {
  const response = await apiClient.post<ApiSuccessResponse<MigrationPreviewDto>>(
    endpoints.guest.migrationPreview,
    {},
    { _dualAuth: true },
  );
  return response.data.data;
}

export async function confirmGuestMigrationApi(input: {
  migrationId: string;
  snapshotVersion: string;
  choices: MigrationChoiceDto[];
}): Promise<MigrationConfirmResultDto> {
  const response = await apiClient.post<
    ApiSuccessResponse<MigrationConfirmResultDto>
  >(endpoints.guest.migrationConfirm, input, { _dualAuth: true });
  return response.data.data;
}

export async function getGuestMigrationApi(
  migrationId: string,
): Promise<MigrationStatusDto> {
  const response = await apiClient.get<ApiSuccessResponse<MigrationStatusDto>>(
    endpoints.guest.migrationDetail(migrationId),
    { _dualAuth: true },
  );
  return response.data.data;
}
