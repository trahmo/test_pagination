import { Directive, OnInit, inject } from '@angular/core';

import { ListService, PermissionService, TrackByService } from '@abp/ng.core';

import type { EmplyeeWithNavigationPropertiesDto } from '../../../proxy/emplyees/models';
import { EmplyeeViewService } from '../services/emplyee.service';
import { EmplyeeDetailViewService } from '../services/emplyee-detail.service';

export const ChildTabDependencies = [];

export const ChildComponentDependencies = [];

@Directive()
export abstract class AbstractEmplyeeComponent implements OnInit {
  public readonly list = inject(ListService);
  public readonly track = inject(TrackByService);
  public readonly service = inject(EmplyeeViewService);
  public readonly serviceDetail = inject(EmplyeeDetailViewService);
  public readonly permissionService = inject(PermissionService);

  protected title = '::Emplyees';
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

  update(record: EmplyeeWithNavigationPropertiesDto) {
    this.serviceDetail.update(record);
  }

  delete(record: EmplyeeWithNavigationPropertiesDto) {
    this.service.delete(record);
  }

  exportToExcel() {
    this.service.exportToExcel();
  }

  checkActionButtonVisibility() {
    if (this.isActionButtonVisible !== null) {
      return;
    }

    const canEdit = this.permissionService.getGrantedPolicy('AbpRahmo.Emplyees.Edit');
    const canDelete = this.permissionService.getGrantedPolicy('AbpRahmo.Emplyees.Delete');
    this.isActionButtonVisible = canEdit || canDelete;
  }
}
