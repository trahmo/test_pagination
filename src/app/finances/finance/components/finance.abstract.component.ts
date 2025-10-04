import { Directive, OnInit, inject } from '@angular/core';

import { ListService, PermissionService, TrackByService } from '@abp/ng.core';

import type { FinanceWithNavigationPropertiesDto } from '../../../proxy/finances/models';
import { FinanceViewService } from '../services/finance.service';
import { FinanceDetailViewService } from '../services/finance-detail.service';

export const ChildTabDependencies = [];

export const ChildComponentDependencies = [];

@Directive()
export abstract class AbstractFinanceComponent implements OnInit {
  public readonly list = inject(ListService);
  public readonly track = inject(TrackByService);
  public readonly service = inject(FinanceViewService);
  public readonly serviceDetail = inject(FinanceDetailViewService);
  public readonly permissionService = inject(PermissionService);

  protected title = '::Finances';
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

  update(record: FinanceWithNavigationPropertiesDto) {
    this.serviceDetail.update(record);
  }

  delete(record: FinanceWithNavigationPropertiesDto) {
    this.service.delete(record);
  }

  exportToExcel() {
    this.service.exportToExcel();
  }

  checkActionButtonVisibility() {
    if (this.isActionButtonVisible !== null) {
      return;
    }

    const canEdit = this.permissionService.getGrantedPolicy('AbpRahmo.Finances.Edit');
    const canDelete = this.permissionService.getGrantedPolicy('AbpRahmo.Finances.Delete');
    this.isActionButtonVisible = canEdit || canDelete;
  }
}
