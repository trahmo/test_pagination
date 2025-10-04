import type { FullAuditedEntityDto, PagedAndSortedResultRequestDto } from '@abp/ng.core';
import type { DepartmentDto } from '../departments/models';

export interface FinanceCreateDto {
  nameE: string;
  isActive: boolean;
  myDate?: string;
  myDecimal: number;
  myFileId?: string;
  mytime?: string;
  departmentId?: number;
}

export interface FinanceDto extends FullAuditedEntityDto<number> {
  nameE: string;
  isActive: boolean;
  myDate?: string;
  myDecimal: number;
  myFileId?: string;
  mytime?: string;
  departmentId?: number;
  concurrencyStamp?: string;
}

export interface FinanceExcelDownloadDto {
  downloadToken?: string;
  filterText?: string;
  nameE?: string;
  isActive?: boolean;
  myDateMin?: string;
  myDateMax?: string;
  myDecimalMin?: number;
  myDecimalMax?: number;
  mytimeMin?: string;
  mytimeMax?: string;
  departmentId?: number;
}

export interface FinanceUpdateDto {
  nameE: string;
  isActive: boolean;
  myDate?: string;
  myDecimal: number;
  myFileId?: string;
  mytime?: string;
  departmentId?: number;
  concurrencyStamp?: string;
}

export interface FinanceWithNavigationPropertiesDto {
  finance: FinanceDto;
  department: DepartmentDto;
}

export interface GetFinancesInput extends PagedAndSortedResultRequestDto {
  filterText?: string;
  nameE?: string;
  isActive?: boolean;
  myDateMin?: string;
  myDateMax?: string;
  myDecimalMin?: number;
  myDecimalMax?: number;
  mytimeMin?: string;
  mytimeMax?: string;
  departmentId?: number;
}
