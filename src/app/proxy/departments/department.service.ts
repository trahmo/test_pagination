import type {
  DepartmentCreateDto,
  DepartmentDto,
  DepartmentExcelDownloadDto,
  DepartmentUpdateDto,
  GetDepartmentsInput,
} from './models';
import { RestService, Rest } from '@abp/ng.core';
import type { PagedResultDto } from '@abp/ng.core';
import { Injectable } from '@angular/core';
import type { DownloadTokenResultDto } from '../shared/models';

@Injectable({
  providedIn: 'root',
})
export class DepartmentService {
  apiName = 'Default';

  create = (input: DepartmentCreateDto, config?: Partial<Rest.Config>) =>
    this.restService.request<any, DepartmentDto>(
      {
        method: 'POST',
        url: '/api/app/departments',
        body: input,
      },
      { apiName: this.apiName, ...config },
    );

  delete = (id: number, config?: Partial<Rest.Config>) =>
    this.restService.request<any, void>(
      {
        method: 'DELETE',
        url: `/api/app/departments/${id}`,
      },
      { apiName: this.apiName, ...config },
    );

  deleteAll = (input: GetDepartmentsInput, config?: Partial<Rest.Config>) =>
    this.restService.request<any, void>(
      {
        method: 'DELETE',
        url: '/api/app/departments/all',
        params: {
          filterText: input.filterText,
          nameEn: input.nameEn,
          nameAr: input.nameAr,
          sorting: input.sorting,
          skipCount: input.skipCount,
          maxResultCount: input.maxResultCount,
        },
      },
      { apiName: this.apiName, ...config },
    );

  deleteByIds = (departmentIds: number[], config?: Partial<Rest.Config>) =>
    this.restService.request<any, void>(
      {
        method: 'DELETE',
        url: '/api/app/departments',
        params: { departmentIds },
      },
      { apiName: this.apiName, ...config },
    );

  get = (id: number, config?: Partial<Rest.Config>) =>
    this.restService.request<any, DepartmentDto>(
      {
        method: 'GET',
        url: `/api/app/departments/${id}`,
      },
      { apiName: this.apiName, ...config },
    );

  getDownloadToken = (config?: Partial<Rest.Config>) =>
    this.restService.request<any, DownloadTokenResultDto>(
      {
        method: 'GET',
        url: '/api/app/departments/download-token',
      },
      { apiName: this.apiName, ...config },
    );

  getList = (input: GetDepartmentsInput, config?: Partial<Rest.Config>) =>
    this.restService.request<any, PagedResultDto<DepartmentDto>>(
      {
        method: 'GET',
        url: '/api/app/departments',
        params: {
          filterText: input.filterText,
          nameEn: input.nameEn,
          nameAr: input.nameAr,
          sorting: input.sorting,
          skipCount: input.skipCount,
          maxResultCount: input.maxResultCount,
        },
      },
      { apiName: this.apiName, ...config },
    );

  getListAsExcelFile = (input: DepartmentExcelDownloadDto, config?: Partial<Rest.Config>) =>
    this.restService.request<any, Blob>(
      {
        method: 'GET',
        responseType: 'blob',
        url: '/api/app/departments/as-excel-file',
        params: {
          downloadToken: input.downloadToken,
          filterText: input.filterText,
          nameEn: input.nameEn,
          nameAr: input.nameAr,
        },
      },
      { apiName: this.apiName, ...config },
    );

  update = (id: number, input: DepartmentUpdateDto, config?: Partial<Rest.Config>) =>
    this.restService.request<any, DepartmentDto>(
      {
        method: 'PUT',
        url: `/api/app/departments/${id}`,
        body: input,
      },
      { apiName: this.apiName, ...config },
    );

  constructor(private restService: RestService) {}
}
