import type {
  GetHRTransEmpsInput,
  HRTransEmpCreateDto,
  HRTransEmpDto,
  HRTransEmpExcelDownloadDto,
  HRTransEmpUpdateDto,
  HRTransEmpWithNavigationPropertiesDto,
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
export class HRTransEmpService {
  apiName = 'Default';

  create = (input: HRTransEmpCreateDto, config?: Partial<Rest.Config>) =>
    this.restService.request<any, HRTransEmpDto>(
      {
        method: 'POST',
        url: '/api/app/hrtrans-emps',
        body: input,
      },
      { apiName: this.apiName, ...config },
    );

  delete = (id: number, config?: Partial<Rest.Config>) =>
    this.restService.request<any, void>(
      {
        method: 'DELETE',
        url: `/api/app/hrtrans-emps/${id}`,
      },
      { apiName: this.apiName, ...config },
    );

  deleteAll = (input: GetHRTransEmpsInput, config?: Partial<Rest.Config>) =>
    this.restService.request<any, void>(
      {
        method: 'DELETE',
        url: '/api/app/hrtrans-emps/all',
        params: {
          filterText: input.filterText,
          sorting: input.sorting,
          skipCount: input.skipCount,
          maxResultCount: input.maxResultCount,
          nameEn: input.nameEn,
          isActive: input.isActive,
          myDateTimeMin: input.myDateTimeMin,
          myDateTimeMax: input.myDateTimeMax,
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

  deleteByIds = (hRTransEmpIds: number[], config?: Partial<Rest.Config>) =>
    this.restService.request<any, void>(
      {
        method: 'DELETE',
        url: '/api/app/hrtrans-emps',
        params: { hRTransEmpIds },
      },
      { apiName: this.apiName, ...config },
    );

  get = (id: number, config?: Partial<Rest.Config>) =>
    this.restService.request<any, HRTransEmpDto>(
      {
        method: 'GET',
        url: `/api/app/hrtrans-emps/${id}`,
      },
      { apiName: this.apiName, ...config },
    );

  getDepartmentLookup = (input: LookupRequestDto, config?: Partial<Rest.Config>) =>
    this.restService.request<any, PagedResultDto<LookupDto<string>>>(
      {
        method: 'GET',
        url: '/api/app/hrtrans-emps/department-lookup',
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
        url: '/api/app/hrtrans-emps/download-token',
      },
      { apiName: this.apiName, ...config },
    );

  getFile = (input: GetFileInput, config?: Partial<Rest.Config>) =>
    this.restService.request<any, Blob>(
      {
        method: 'GET',
        responseType: 'blob',
        url: '/api/app/hrtrans-emps/file',
        params: { downloadToken: input.downloadToken, fileId: input.fileId },
      },
      { apiName: this.apiName, ...config },
    );

  getList = (input: GetHRTransEmpsInput, config?: Partial<Rest.Config>) =>
    this.restService.request<any, PagedResultDto<HRTransEmpWithNavigationPropertiesDto>>(
      {
        method: 'GET',
        url: '/api/app/hrtrans-emps',
        params: {
          filterText: input.filterText,
          sorting: input.sorting,
          skipCount: input.skipCount,
          maxResultCount: input.maxResultCount,
          nameEn: input.nameEn,
          isActive: input.isActive,
          myDateTimeMin: input.myDateTimeMin,
          myDateTimeMax: input.myDateTimeMax,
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

  getListAsExcelFile = (input: HRTransEmpExcelDownloadDto, config?: Partial<Rest.Config>) =>
    this.restService.request<any, Blob>(
      {
        method: 'GET',
        responseType: 'blob',
        url: '/api/app/hrtrans-emps/as-excel-file',
        params: {
          downloadToken: input.downloadToken,
          filterText: input.filterText,
          nameEn: input.nameEn,
          isActive: input.isActive,
          myDateTimeMin: input.myDateTimeMin,
          myDateTimeMax: input.myDateTimeMax,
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
    this.restService.request<any, HRTransEmpWithNavigationPropertiesDto>(
      {
        method: 'GET',
        url: `/api/app/hrtrans-emps/with-navigation-properties/${id}`,
      },
      { apiName: this.apiName, ...config },
    );

  update = (id: number, input: HRTransEmpUpdateDto, config?: Partial<Rest.Config>) =>
    this.restService.request<any, HRTransEmpDto>(
      {
        method: 'PUT',
        url: `/api/app/hrtrans-emps/${id}`,
        body: input,
      },
      { apiName: this.apiName, ...config },
    );

  uploadFile = (input: FormData, config?: Partial<Rest.Config>) =>
    this.restService.request<any, AppFileDescriptorDto>(
      {
        method: 'POST',
        url: '/api/app/hrtrans-emps/upload-file',
        body: input,
      },
      { apiName: this.apiName, ...config },
    );

  constructor(private restService: RestService) {}
}
