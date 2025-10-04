import type { FullAuditedEntityDto, PagedAndSortedResultRequestDto } from '@abp/ng.core';
import type { DepartmentDto } from '../departments/models';

export interface EmplyeeCreateDto {
  nameEn: string;
  nameAr: string;
  myBool: boolean;
  myDareTime?: string;
  myDateOnly?: string;
  myDecimal: number;
  myFile1Id?: string;
  myTimeOnly?: string;
  departmentId: number;
}

export interface EmplyeeDto extends FullAuditedEntityDto<number> {
  nameEn: string;
  nameAr: string;
  myBool: boolean;
  myDareTime?: string;
  myDateOnly?: string;
  myDecimal: number;
  myFile1Id?: string;
  myTimeOnly?: string;
  departmentId: number;
  concurrencyStamp?: string;
}

export interface EmplyeeExcelDownloadDto {
  downloadToken?: string;
  filterText?: string;
  nameEn?: string;
  nameAr?: string;
  myBool?: boolean;
  myDareTimeMin?: string;
  myDareTimeMax?: string;
  myDateOnlyMin?: string;
  myDateOnlyMax?: string;
  myDecimalMin?: number;
  myDecimalMax?: number;
  myTimeOnlyMin?: string;
  myTimeOnlyMax?: string;
  departmentId?: number;
}

export interface EmplyeeUpdateDto {
  nameEn: string;
  nameAr: string;
  myBool: boolean;
  myDareTime?: string;
  myDateOnly?: string;
  myDecimal: number;
  myFile1Id?: string;
  myTimeOnly?: string;
  departmentId: number;
  concurrencyStamp?: string;
}

export interface EmplyeeWithNavigationPropertiesDto {
  emplyee: EmplyeeDto;
  department: DepartmentDto;
}

export interface GetEmplyeesInput extends PagedAndSortedResultRequestDto {
  filterText?: string;
  nameEn?: string;
  nameAr?: string;
  myBool?: boolean;
  myDareTimeMin?: string;
  myDareTimeMax?: string;
  myDateOnlyMin?: string;
  myDateOnlyMax?: string;
  myDecimalMin?: number;
  myDecimalMax?: number;
  myTimeOnlyMin?: string;
  myTimeOnlyMax?: string;
  departmentId?: number;
}
