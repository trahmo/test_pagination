import type { FullAuditedEntityDto, PagedAndSortedResultRequestDto } from '@abp/ng.core';

export interface DepartmentCreateDto extends DepartmentCreateDtoBase {}

export interface DepartmentCreateDtoBase {
  nameEn: string;
  nameAr?: string;
}

export interface DepartmentDto extends DepartmentDtoBase {}

export interface DepartmentDtoBase extends FullAuditedEntityDto<number> {
  nameEn?: string;
  nameAr?: string;
  concurrencyStamp?: string;
}

export interface DepartmentExcelDownloadDto extends DepartmentExcelDownloadDtoBase {}

export interface DepartmentExcelDownloadDtoBase {
  downloadToken?: string;
  filterText?: string;
  nameEn?: string;
  nameAr?: string;
}

export interface DepartmentUpdateDto extends DepartmentUpdateDtoBase {}

export interface DepartmentUpdateDtoBase {
  nameEn: string;
  nameAr?: string;
  concurrencyStamp?: string;
}

export interface GetDepartmentsInput extends GetDepartmentsInputBase {}

export interface GetDepartmentsInputBase extends PagedAndSortedResultRequestDto {
  filterText?: string;
  nameEn?: string;
  nameAr?: string;
}
