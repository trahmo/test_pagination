import type {
  EmplyeeCreateDto,
  EmplyeeDto,
  EmplyeeExcelDownloadDto,
  EmplyeeUpdateDto,
  EmplyeeWithNavigationPropertiesDto,
  GetEmplyeesInput,
} from './models';
import { RestService, Rest } from '@abp/ng.core';
import type { PagedResultDto } from '@abp/ng.core';
import { Injectable } from '@angular/core';
import type {
  AppFileDescriptorDto,
  DownloadTokenResultDto,
  GetFileInput,
  LookupDto,
  LookupRequestDto,
} from '../shared/models';

@Injectable({
  providedIn: 'root',
})
export class EmplyeeService {
  apiName = 'Default';

  create = (input: EmplyeeCreateDto, config?: Partial<Rest.Config>) =>
    this.restService.request<any, EmplyeeDto>(
      {
        method: 'POST',
        url: '/api/app/emplyees',
        body: input,
      },
      { apiName: this.apiName, ...config },
    );

  delete = (id: number, config?: Partial<Rest.Config>) =>
    this.restService.request<any, void>(
      {
        method: 'DELETE',
        url: `/api/app/emplyees/${id}`,
      },
      { apiName: this.apiName, ...config },
    );

  deleteAll = (input: GetEmplyeesInput, config?: Partial<Rest.Config>) =>
    this.restService.request<any, void>(
      {
        method: 'DELETE',
        url: '/api/app/emplyees/all',
        params: {
          filterText: input.filterText,
          sorting: input.sorting,
          skipCount: input.skipCount,
          maxResultCount: input.maxResultCount,
          nameEn: input.nameEn,
          nameAr: input.nameAr,
          myBool: input.myBool,
          myDareTimeMin: input.myDareTimeMin,
          myDareTimeMax: input.myDareTimeMax,
          myDateOnlyMin: input.myDateOnlyMin,
          myDateOnlyMax: input.myDateOnlyMax,
          myDecimalMin: input.myDecimalMin,
          myDecimalMax: input.myDecimalMax,
          myTimeOnlyMin: input.myTimeOnlyMin,
          myTimeOnlyMax: input.myTimeOnlyMax,
          departmentId: input.departmentId,
        },
      },
      { apiName: this.apiName, ...config },
    );

  deleteByIds = (emplyeeIds: number[], config?: Partial<Rest.Config>) =>
    this.restService.request<any, void>(
      {
        method: 'DELETE',
        url: '/api/app/emplyees',
        params: { emplyeeIds },
      },
      { apiName: this.apiName, ...config },
    );

  get = (id: number, config?: Partial<Rest.Config>) =>
    this.restService.request<any, EmplyeeDto>(
      {
        method: 'GET',
        url: `/api/app/emplyees/${id}`,
      },
      { apiName: this.apiName, ...config },
    );

  getDepartmentLookup = (input: LookupRequestDto, config?: Partial<Rest.Config>) =>
    this.restService.request<any, PagedResultDto<LookupDto<string>>>(
      {
        method: 'GET',
        url: '/api/app/emplyees/department-lookup',
        params: {
          filter: input.filter,
          skipCount: input.skipCount,
          maxResultCount: input.maxResultCount,
        },
      },
      { apiName: this.apiName, ...config },
    );

  getDownloadToken = (config?: Partial<Rest.Config>) =>
    this.restService.request<any, DownloadTokenResultDto>(
      {
        method: 'GET',
        url: '/api/app/emplyees/download-token',
      },
      { apiName: this.apiName, ...config },
    );

  getFile = (input: GetFileInput, config?: Partial<Rest.Config>) =>
    this.restService.request<any, Blob>(
      {
        method: 'GET',
        responseType: 'blob',
        url: '/api/app/emplyees/file',
        params: { downloadToken: input.downloadToken, fileId: input.fileId },
      },
      { apiName: this.apiName, ...config },
    );

  getList = (input: GetEmplyeesInput, config?: Partial<Rest.Config>) =>
    this.restService.request<any, PagedResultDto<EmplyeeWithNavigationPropertiesDto>>(
      {
        method: 'GET',
        url: '/api/app/emplyees',
        params: {
          filterText: input.filterText,
          sorting: input.sorting,
          skipCount: input.skipCount,
          maxResultCount: input.maxResultCount,
          nameEn: input.nameEn,
          nameAr: input.nameAr,
          myBool: input.myBool,
          myDareTimeMin: input.myDareTimeMin,
          myDareTimeMax: input.myDareTimeMax,
          myDateOnlyMin: input.myDateOnlyMin,
          myDateOnlyMax: input.myDateOnlyMax,
          myDecimalMin: input.myDecimalMin,
          myDecimalMax: input.myDecimalMax,
          myTimeOnlyMin: input.myTimeOnlyMin,
          myTimeOnlyMax: input.myTimeOnlyMax,
          departmentId: input.departmentId,
        },
      },
      { apiName: this.apiName, ...config },
    );

  getListAsExcelFile = (input: EmplyeeExcelDownloadDto, config?: Partial<Rest.Config>) =>
    this.restService.request<any, Blob>(
      {
        method: 'GET',
        responseType: 'blob',
        url: '/api/app/emplyees/as-excel-file',
        params: {
          downloadToken: input.downloadToken,
          filterText: input.filterText,
          nameEn: input.nameEn,
          nameAr: input.nameAr,
          myBool: input.myBool,
          myDareTimeMin: input.myDareTimeMin,
          myDareTimeMax: input.myDareTimeMax,
          myDateOnlyMin: input.myDateOnlyMin,
          myDateOnlyMax: input.myDateOnlyMax,
          myDecimalMin: input.myDecimalMin,
          myDecimalMax: input.myDecimalMax,
          myTimeOnlyMin: input.myTimeOnlyMin,
          myTimeOnlyMax: input.myTimeOnlyMax,
          departmentId: input.departmentId,
        },
      },
      { apiName: this.apiName, ...config },
    );

  getWithNavigationProperties = (id: number, config?: Partial<Rest.Config>) =>
    this.restService.request<any, EmplyeeWithNavigationPropertiesDto>(
      {
        method: 'GET',
        url: `/api/app/emplyees/with-navigation-properties/${id}`,
      },
      { apiName: this.apiName, ...config },
    );

  update = (id: number, input: EmplyeeUpdateDto, config?: Partial<Rest.Config>) =>
    this.restService.request<any, EmplyeeDto>(
      {
        method: 'PUT',
        url: `/api/app/emplyees/${id}`,
        body: input,
      },
      { apiName: this.apiName, ...config },
    );

  uploadFile = (input: FormData, config?: Partial<Rest.Config>) =>
    this.restService.request<any, AppFileDescriptorDto>(
      {
        method: 'POST',
        url: '/api/app/emplyees/upload-file',
        body: input,
      },
      { apiName: this.apiName, ...config },
    );

  constructor(private restService: RestService) {}
}
