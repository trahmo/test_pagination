import type {
  FinanceCreateDto,
  FinanceDto,
  FinanceExcelDownloadDto,
  FinanceUpdateDto,
  FinanceWithNavigationPropertiesDto,
  GetFinancesInput,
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
export class FinanceService {
  apiName = 'Default';

  create = (input: FinanceCreateDto, config?: Partial<Rest.Config>) =>
    this.restService.request<any, FinanceDto>(
      {
        method: 'POST',
        url: '/api/app/finances',
        body: input,
      },
      { apiName: this.apiName, ...config },
    );

  delete = (id: number, config?: Partial<Rest.Config>) =>
    this.restService.request<any, void>(
      {
        method: 'DELETE',
        url: `/api/app/finances/${id}`,
      },
      { apiName: this.apiName, ...config },
    );

  deleteAll = (input: GetFinancesInput, config?: Partial<Rest.Config>) =>
    this.restService.request<any, void>(
      {
        method: 'DELETE',
        url: '/api/app/finances/all',
        params: {
          filterText: input.filterText,
          sorting: input.sorting,
          skipCount: input.skipCount,
          maxResultCount: input.maxResultCount,
          nameE: input.nameE,
          isActive: input.isActive,
          myDateMin: input.myDateMin,
          myDateMax: input.myDateMax,
          myDecimalMin: input.myDecimalMin,
          myDecimalMax: input.myDecimalMax,
          mytimeMin: input.mytimeMin,
          mytimeMax: input.mytimeMax,
          departmentId: input.departmentId,
        },
      },
      { apiName: this.apiName, ...config },
    );

  deleteByIds = (financeIds: number[], config?: Partial<Rest.Config>) =>
    this.restService.request<any, void>(
      {
        method: 'DELETE',
        url: '/api/app/finances',
        params: { financeIds },
      },
      { apiName: this.apiName, ...config },
    );

  get = (id: number, config?: Partial<Rest.Config>) =>
    this.restService.request<any, FinanceDto>(
      {
        method: 'GET',
        url: `/api/app/finances/${id}`,
      },
      { apiName: this.apiName, ...config },
    );

  getDepartmentLookup = (input: LookupRequestDto, config?: Partial<Rest.Config>) =>
    this.restService.request<any, PagedResultDto<LookupDto<string>>>(
      {
        method: 'GET',
        url: '/api/app/finances/department-lookup',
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
        url: '/api/app/finances/download-token',
      },
      { apiName: this.apiName, ...config },
    );

  getFile = (input: GetFileInput, config?: Partial<Rest.Config>) =>
    this.restService.request<any, Blob>(
      {
        method: 'GET',
        responseType: 'blob',
        url: '/api/app/finances/file',
        params: { downloadToken: input.downloadToken, fileId: input.fileId },
      },
      { apiName: this.apiName, ...config },
    );

  getList = (input: GetFinancesInput, config?: Partial<Rest.Config>) => {
    console.log('=== FINANCE PROXY SERVICE getList DEBUG ===');
    console.log('Input parameters:', input);
    console.log('Sorting parameter:', input.sorting);
    console.log('Sorting parameter type:', typeof input.sorting);
    console.log('Sorting parameter length:', input.sorting?.length);
    console.log('SkipCount:', input.skipCount);
    console.log('MaxResultCount:', input.maxResultCount);
    console.log('===========================================');
    
    const requestParams = {
      filterText: input.filterText,
      Sorting: input.sorting, // Backend expects 'Sorting' with capital S
      skipCount: input.skipCount,
      maxResultCount: input.maxResultCount,
      nameE: input.nameE,
      isActive: input.isActive,
      myDateMin: input.myDateMin,
      myDateMax: input.myDateMax,
      myDecimalMin: input.myDecimalMin,
      myDecimalMax: input.myDecimalMax,
      mytimeMin: input.mytimeMin,
      mytimeMax: input.mytimeMax,
      departmentId: input.departmentId,
    };
    
    console.log('=== REQUEST PARAMS BEING SENT TO BACKEND ===');
    console.log('Full request params:', requestParams);
    console.log('Sorting param specifically:', requestParams.Sorting);
    console.log('SkipCount param:', requestParams.skipCount);
    console.log('MaxResultCount param:', requestParams.maxResultCount);
    console.log('============================================');
    
    return this.restService.request<any, PagedResultDto<FinanceWithNavigationPropertiesDto>>(
      {
        method: 'GET',
        url: '/api/app/finances',
        params: requestParams,
      },
      { apiName: this.apiName, ...config },
    );
  };

  getListAsExcelFile = (input: FinanceExcelDownloadDto, config?: Partial<Rest.Config>) =>
    this.restService.request<any, Blob>(
      {
        method: 'GET',
        responseType: 'blob',
        url: '/api/app/finances/as-excel-file',
        params: {
          downloadToken: input.downloadToken,
          filterText: input.filterText,
          nameE: input.nameE,
          isActive: input.isActive,
          myDateMin: input.myDateMin,
          myDateMax: input.myDateMax,
          myDecimalMin: input.myDecimalMin,
          myDecimalMax: input.myDecimalMax,
          mytimeMin: input.mytimeMin,
          mytimeMax: input.mytimeMax,
          departmentId: input.departmentId,
        },
      },
      { apiName: this.apiName, ...config },
    );

  getWithNavigationProperties = (id: number, config?: Partial<Rest.Config>) =>
    this.restService.request<any, FinanceWithNavigationPropertiesDto>(
      {
        method: 'GET',
        url: `/api/app/finances/with-navigation-properties/${id}`,
      },
      { apiName: this.apiName, ...config },
    );

  update = (id: number, input: FinanceUpdateDto, config?: Partial<Rest.Config>) =>
    this.restService.request<any, FinanceDto>(
      {
        method: 'PUT',
        url: `/api/app/finances/${id}`,
        body: input,
      },
      { apiName: this.apiName, ...config },
    );

  uploadFile = (input: FormData, config?: Partial<Rest.Config>) =>
    this.restService.request<any, AppFileDescriptorDto>(
      {
        method: 'POST',
        url: '/api/app/finances/upload-file',
        body: input,
      },
      { apiName: this.apiName, ...config },
    );

  constructor(private restService: RestService) {}
}
