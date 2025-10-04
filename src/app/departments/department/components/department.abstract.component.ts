import { Directive, OnInit, inject } from '@angular/core';

import { ListService, PermissionService, TrackByService } from '@abp/ng.core';

import type { DepartmentDto } from '../../../proxy/departments/models';
import { DepartmentViewService } from '../services/department.service';
import { DepartmentDetailViewService } from '../services/department-detail.service';

export const ChildTabDependencies = [];

export const ChildComponentDependencies = [];

@Directive()
export abstract class AbstractDepartmentComponent implements OnInit {
  public readonly list = inject(ListService);
  public readonly track = inject(TrackByService);
  public readonly service = inject(DepartmentViewService);
  public readonly serviceDetail = inject(DepartmentDetailViewService);
  public readonly permissionService = inject(PermissionService);

  protected title = '::Departments';
  protected isActionButtonVisible: boolean | null = null;

  ngOnInit() {
    this.service.hookToQuery();
    this.checkActionButtonVisibility();
  }

  clearFilters() {
    this.service.clearFilters();
  }

  showForm() {
    this.serviceDetail.showForm();
  }

  create() {
    this.serviceDetail.selected = undefined;
    this.serviceDetail.showForm();
  }

  update(record: DepartmentDto) {
    this.serviceDetail.update(record);
  }

  delete(record: DepartmentDto) {
    this.service.delete(record);
  }

  exportToExcel() {
    this.service.exportToExcel();
  }

  checkActionButtonVisibility() {
    if (this.isActionButtonVisible !== null) {
      return;
    }

    const canEdit = this.permissionService.getGrantedPolicy('AbpRahmo.Departments.Edit');
    const canDelete = this.permissionService.getGrantedPolicy('AbpRahmo.Departments.Delete');
    this.isActionButtonVisible = canEdit || canDelete;
  }
}
