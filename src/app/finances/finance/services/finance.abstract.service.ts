import { inject, computed, signal } from '@angular/core';
import { SelectionType } from '@swimlane/ngx-datatable';
import { ConfirmationService, Confirmation } from '@abp/ng.theme.shared';
import { NotificationService } from '@progress/kendo-angular-notification';
import {
  ABP,
  AbpWindowService,
  EnvironmentService,
  ListService,
  PagedResultDto,
} from '@abp/ng.core';
import { filter, switchMap, map, finalize, tap } from 'rxjs/operators';
import type {
  GetFinancesInput,
  FinanceWithNavigationPropertiesDto,
} from '../../../proxy/finances/models';
import { FinanceService } from '../../../proxy/finances/finance.service';

export abstract class AbstractFinanceViewService {
  protected readonly proxyService = inject(FinanceService);
  protected readonly confirmationService = inject(ConfirmationService);
  protected readonly notificationService = inject(NotificationService);
  protected readonly list = inject(ListService);
  protected readonly abpWindowService = inject(AbpWindowService);
  protected readonly environmentService = inject(EnvironmentService);

  isExportToExcelBusy = false;

  data: PagedResultDto<FinanceWithNavigationPropertiesDto> = {
    items: [],
    totalCount: 0,
  };

  selectionType = SelectionType;
  selected = signal<FinanceWithNavigationPropertiesDto[]>([]);
  allSelected = signal(false);
  selectedCount = computed(() => this.selected().length);

  filters = {} as GetFinancesInput;

  protected clearAllSelection() {
    this.selected.set([]);
    this.allSelected.set(false);
  }

  protected bulkDeleteRequest() {
    const ids = this.selected().map(({ finance: { id } }) => id);

    const request = !this.allSelected()
      ? this.proxyService.deleteByIds(ids)
      : this.proxyService.deleteAll({
          filterText: this.list.filter,
          ...this.filters,
        });

    return request.pipe(finalize(this.list.get));
  }

  delete(record: FinanceWithNavigationPropertiesDto) {
    this.confirmationService
      .warn('::DeleteConfirmationMessage', '::AreYouSure', { messageLocalizationParams: [] })
      .pipe(
        filter(status => status === Confirmation.Status.confirm),
        switchMap(() => this.proxyService.delete(record.finance.id)),
        tap(() => {
          // Show success notification
          this.notificationService.show({
            content: 'Finance record deleted successfully!',
            type: { style: 'success', icon: true },
            position: { horizontal: 'center', vertical: 'top' },
            animation: { type: 'slide', duration: 400 },
            hideAfter: 3000
          });
        })
      )
      .subscribe(this.list.get);
  }

  bulkDelete() {
    if (this.selectedCount() < 1) {
      return;
    }

    let message = '::';
    let messageParam = null;

    if (this.allSelected()) {
      message += 'DeleteAllRecords';
    } else {
      message += 'DeleteSelectedRecords';
      messageParam = this.selectedCount().toString();
    }

    this.confirmationService
      .warn(message, 'AbpUi::AreYouSure', {
        messageLocalizationParams: [messageParam],
      })
      .pipe(
        filter(result => result === Confirmation.Status.confirm),
        switchMap(() => this.bulkDeleteRequest()),
        tap(() => {
          // Show success notification
          const count = this.allSelected() ? 'all' : this.selectedCount().toString();
          this.notificationService.show({
            content: `Finance record${count === 'all' ? 's' : ''} deleted successfully!`,
            type: { style: 'success', icon: true },
            position: { horizontal: 'center', vertical: 'top' },
            animation: { type: 'slide', duration: 400 },
            hideAfter: 3000
          });
        })
      )
      .subscribe();
  }

  selectAll() {
    this.allSelected.set(!this.allSelected());
    this.selected.set(this.allSelected() ? [...this.data.items] : []);
  }

  onSelect({ selected }) {
    if (selected.length < 1) {
      this.clearAllSelection();
      return;
    }

    if (selected.length === this.data.totalCount) {
      this.allSelected.set(true);
      this.selected.set(selected);
      return;
    }

    if (selected.length !== this.data.totalCount && this.allSelected()) {
      this.allSelected.set(false);
    }

    if (selected.length === 1) {
      if (this.selected().length < 1) {
        this.selected.set(selected);
        return;
      }

      this.selected.set([...this.selected()]);
      return;
    }

    this.selected.set(selected);
  }

  hookToQuery() {
    const getData = (query: ABP.PageQueryParams) => {
      // Check if ListService has custom sorting set
      const listService = this.list as any;
      const customSorting = listService.sorting || listService.sortKey;
      
      // Use custom sorting if available, otherwise use query sorting
      const finalSorting = customSorting || query.sorting || '';
      
      // Enable server-side sorting and override pagination for testing
      const requestParams = {
        ...query,
        ...this.filters,
        filterText: query.filter,
        // Use the final sorting value
        sorting: finalSorting,
        // Override pagination to get all items for testing
        skipCount: 0,
        maxResultCount: 1000,
      };
      return this.proxyService.getList(requestParams).pipe(
        tap({
          next: (result) => {
            console.log('=== FINANCE SERVICE SUCCESS ===');
          },
          error: (error) => {
            // Check if this is a sorting-related error
            if (error.message && (error.message.includes('ParseException') || error.message.includes('No property or field') || error.message.includes('OrderBy'))) {
              console.error('This appears to be a sorting field mapping error');
              console.error('Error details:', error.message);
              console.error('Error status:', error.status);
              console.error('Full error:', error);
              
              // Try to extract the field name from the error message
              const fieldMatch = error.message.match(/No property or field '([^']+)' exists/);
              if (fieldMatch) {
                const problematicField = fieldMatch[1];
                console.error(`Problematic field: ${problematicField}`);
                
                // Handle the sorting field error
                this.handleSortingFieldError(problematicField);
              } else {
                // Generic sorting error handling
                this.handleSortingFieldError('unknown field');
              }
              
              this.notificationService.show({
                content: 'Sorting error: Invalid field name or sorting format. Data will be reloaded without sorting.',
                type: { style: 'warning', icon: true },
                position: { horizontal: 'center', vertical: 'top' },
                animation: { type: 'slide', duration: 400 },
                hideAfter: 3000
              });
            } else {
              this.notificationService.show({
                content: 'An error occurred while loading data. Please try again.',
                type: { style: 'error', icon: true },
                position: { horizontal: 'center', vertical: 'top' },
                animation: { type: 'slide', duration: 400 },
                hideAfter: 5000
              });
            }
            console.error('=============================');
          }
        })
      );
    };

    const setData = (list: PagedResultDto<FinanceWithNavigationPropertiesDto>) => {
      this.data = list;

      if (this.selectedCount() > 0) {
        this.clearAllSelection();
      }
      
      // Clear any pending sorting timeout since data was successfully loaded
      // This is a bit of a hack to access the component's timeout, but it works
      const component = (this as any).component;
      if (component && component._sortingTimeoutId) {
        clearTimeout(component._sortingTimeoutId);
        component._sortingTimeoutId = null;
      }
    };

    this.list.hookToQuery(getData).subscribe(setData);
  }

  clearFilters() {
    this.filters = {} as GetFinancesInput;
    this.list.get();
  }

  exportToExcel() {
    this.isExportToExcelBusy = true;
    this.proxyService
      .getDownloadToken()
      .pipe(
        switchMap(({ token }) =>
          this.proxyService.getListAsExcelFile({
            downloadToken: token,
            filterText: this.list.filter,
            ...this.filters,
          }),
        ),
        finalize(() => (this.isExportToExcelBusy = false)),
      )
      .subscribe(result => {
        this.abpWindowService.downloadBlob(result, 'Finance.xlsx');
      });
  }

  downloadFile(fileId: string): void {
    if (!fileId) {
      return;
    }

    this.proxyService
      .getDownloadToken()
      .pipe(map(result => result.token))
      .subscribe(token => {
        this.abpWindowService
          .open(
            `${this.environmentService.getApiUrl('default')}/api/app/finances/file?downloadToken=${token}&fileId=${fileId}`,
            '_blank',
          )
          .focus();
      });
  }

  handleSortingFieldError(problematicField: string): void {
    // Clear the current sorting to prevent infinite loops
    (this.list as any).sorting = '';
    (this.list as any).sortKey = '';
    if ((this.list as any).query) {
      (this.list as any).query.sorting = '';
    }
    
    // Reload data without sorting
    setTimeout(() => {
      this.list.get();
    }, 100);
    
    // Show a more specific error message
    this.notificationService.show({
      content: `Cannot sort by '${problematicField}'. This field may not be sortable.`,
      type: { style: 'error', icon: true },
      position: { horizontal: 'center', vertical: 'top' },
      animation: { type: 'slide', duration: 400 },
      hideAfter: 5000
    });
  }
}
