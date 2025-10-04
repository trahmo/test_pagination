import type { FullAuditedEntityDto, PagedAndSortedResultRequestDto } from '@abp/ng.core';
import type { DepartmentDto } from '../departments/models';

export interface GetHRTransEmpsInput extends PagedAndSortedResultRequestDto {
  filterText?: string;
  nameEn?: string;
  isActive?: boolean;
  myDateTimeMin?: string;
  myDateTimeMax?: string;
  myDateOnlyMin?: string;
  myDateOnlyMax?: string;
  myDecimalMin?: number;
  myDecimalMax?: number;
  myTimeOnlyMin?: string;
  myTimeOnlyMax?: string;
  departmentId?: number;
}

export interface HRTransEmpCreateDto {
  nameEn: string;
  isActive: boolean;
  myDateTime?: string;
  myDateOnly?: string;
  myDecimal: number;
  myFileId?: string;
  myTimeOnly?: string;
  departmentId: number;
}

export interface HRTransEmpDto extends FullAuditedEntityDto<number> {
  nameEn: string;
  isActive: boolean;
  myDateTime?: string;
  myDateOnly?: string;
  myDecimal: number;
  myFileId?: string;
  myTimeOnly?: string;
  departmentId: number;
  concurrencyStamp?: string;
}

export interface HRTransEmpExcelDownloadDto {
  downloadToken?: string;
  filterText?: string;
  nameEn?: string;
  isActive?: boolean;
  myDateTimeMin?: string;
  myDateTimeMax?: string;
  myDateOnlyMin?: string;
  myDateOnlyMax?: string;
  myDecimalMin?: number;
  myDecimalMax?: number;
  myTimeOnlyMin?: string;
  myTimeOnlyMax?: string;
  departmentId?: number;
}

export interface HRTransEmpUpdateDto {
  nameEn: string;
  isActive: boolean;
  myDateTime?: string;
  myDateOnly?: string;
  myDecimal: number;
  myFileId?: string;
  myTimeOnly?: string;
  departmentId: number;
  concurrencyStamp?: string;
}

export interface HRTransEmpWithNavigationPropertiesDto {
  hrTransEmp: HRTransEmpDto;
  department: DepartmentDto;
}
