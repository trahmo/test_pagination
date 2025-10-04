import { ChangeDetectionStrategy, Component, OnInit, OnDestroy, inject, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { DataStateChangeEvent, GridDataResult } from '@progress/kendo-angular-grid';
import {
  NgbDateAdapter,
  NgbTimeAdapter,
  NgbCollapseModule,
  NgbDatepickerModule,
  NgbTimepickerModule,
  NgbDropdownModule,
} from '@ng-bootstrap/ng-bootstrap';
import { NgxValidateCoreModule } from '@ngx-validate/core';
import { GridModule, GridComponent, ColumnComponent } from '@progress/kendo-angular-grid';
import { NotificationModule, NotificationService, NotificationContainerComponent } from '@progress/kendo-angular-notification';
import { ExcelExportModule } from '@progress/kendo-angular-excel-export';
import { ListService, LocalizationPipe, PermissionDirective, ConfigStateService } from '@abp/ng.core';
import {
  DateAdapter,
  TimeAdapter,
} from '@abp/ng.theme.shared';
import { PageComponent, PageToolbarContainerComponent } from '@abp/ng.components/page';
import {
  AdvancedEntityFiltersComponent,
  AdvancedEntityFiltersFormComponent,
} from '@volo/abp.commercial.ng.ui';
import { KENDO_DROPDOWNS } from '@progress/kendo-angular-dropdowns';
import { FinanceViewService } from '../services/finance.service';
import { FinanceDetailViewService } from '../services/finance-detail.service';
import { FinanceDetailModalComponent } from './finance-detail.component';
import {
  AbstractFinanceComponent,
  ChildTabDependencies,
  ChildComponentDependencies,
} from './finance.abstract.component';
import { AdvancedKendoExcelService, ExcelColumnDefinition } from '../../../shared/services/advanced-kendo-excel.service';

import type { FinanceWithNavigationPropertiesDto } from '../../../proxy/finances/models';

// Define SortDescriptor interface locally to match Kendo's interface
interface SortDescriptor {
  field: string;
  dir?: 'asc' | 'desc';
} 

@Component({
  selector: 'app-finance',
  changeDetection: ChangeDetectionStrategy.Default,
  imports: [
    ...ChildTabDependencies,
    NgbCollapseModule,
    NgbDatepickerModule,
    NgbTimepickerModule,
    NgbDropdownModule,
    NgxValidateCoreModule,
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    GridModule,
    GridComponent,
    ColumnComponent,
    NotificationModule,
    NotificationContainerComponent,
    ExcelExportModule,
    PermissionDirective,
    LocalizationPipe,
    PageComponent,
    PageToolbarContainerComponent,
    AdvancedEntityFiltersComponent,
    AdvancedEntityFiltersFormComponent,
    KENDO_DROPDOWNS,
    FinanceDetailModalComponent,
    ...ChildComponentDependencies,
  ],
  providers: [
    ListService,
    FinanceViewService,
    FinanceDetailViewService,
    NotificationService,
    { provide: NgbDateAdapter, useClass: DateAdapter },
    { provide: NgbTimeAdapter, useClass: TimeAdapter },
  ],
  templateUrl: './finance.component.html',
  styles: `
    /* Default Kendo Grid styling - minimal customizations */
    .modal-backdrop {
      background-color: rgba(0, 0, 0, 0.5);
    }
    
    /* Basic row hover effect */
    ::ng-deep kendo-grid tbody tr {
      cursor: pointer;
    }
    
    ::ng-deep kendo-grid tbody tr:hover {
      background-color: #f8f9fa;
    }
  `,
})
export class FinanceComponent extends AbstractFinanceComponent implements OnDestroy {
  @ViewChild('financeGrid') financeGrid!: GridComponent;


  
  get gridData(): { data: any[], total: number } {
    return {
      data: this.service.data?.items || [],
      total: this.service.data?.totalCount ?? 0
    };
  }
  


  private readonly notificationService = inject(NotificationService);
  private readonly kendoExcelService = inject(AdvancedKendoExcelService);
  private readonly configState = inject(ConfigStateService);
  
  showActionPopup = false;
  selectedRecord: FinanceWithNavigationPropertiesDto | null = null;
  currentlySelectedRow: FinanceWithNavigationPropertiesDto | null = null;
  sort: SortDescriptor[] = [];
  
  // Excel export columns definition
  excelColumns: ExcelColumnDefinition[] = [
    { field: 'finance.nameE', title: 'Name', width: 150, type: 'text' },
    { field: 'finance.myDate', title: 'Date', width: 120, type: 'date' },
    { field: 'finance.isActive', title: 'Active', width: 80, type: 'boolean' },
    { field: 'finance.myDecimal', title: 'Decimal Value', width: 120, type: 'currency' },
    { field: 'finance.mytime', title: 'Time', width: 100, type: 'text' },
    { field: 'department.nameEn', title: 'Department', width: 150, type: 'text' },
    { field: 'finance.myFileId', title: 'File ID', width: 100, type: 'text' }
  ];

  ngOnInit() {
    super.ngOnInit();

    // Additional debug: Check data loading after longer delay
    setTimeout(() => {
      if (this.service.data.items && this.service.data.items.length > 0) {
        console.log('First item sample:', this.service.data.items[0]);
      }
    }, 5000);
  }

  ngOnDestroy() {
    // Cleanup if needed
  }

  isRTL(): boolean {
    const currentLanguage = this.configState.getOne('localization');
    return currentLanguage?.currentCulture?.cultureName === 'ar' || 
           currentLanguage?.currentCulture?.cultureName === 'ar-SA';
  }

  onDataStateChange(state: DataStateChangeEvent): void {
    try {
      // Update the sort property for Kendo Grid
      this.sort = state.sort || [];
      
      // Handle server-side sorting
      let sortString = '';
      if (state.sort && state.sort.length > 0) {
        const sortDescriptors = state.sort
          .map(sort => {
            const originalField = sort.field;
            const mappedField = this.mapFieldNameForBackend(originalField);
            const direction = sort.dir || 'asc';
            const sortClause = `${mappedField} ${direction}`;
            return sortClause;
          });
        
        sortString = sortDescriptors.join(',');
      }
      
      // Set the sorting on the ListService
      (this.list as any).sorting = sortString;
      (this.list as any).sortKey = sortString;
      
      if ((this.list as any).query) {
        (this.list as any).query.sorting = sortString;
      }
      // Update pagination - disable pagination completely for testing
      this.list.page = 1; // Always use page 1 for testing
      this.list.maxResultCount = 1000; // Use very large number to get all items
      
      // Refresh the data with a small delay to ensure sorting is set
      setTimeout(() => {
        this.list.get();
      }, 100);
      
    } catch (error) {
      console.error('Error in onDataStateChange:', error);
      this.resetSortingAndReload();
    }
  }

  resetSortingAndReload(): void {
    // Clear sorting state
    this.sort = [];
    (this.list as any).sorting = '';
    (this.list as any).sortKey = '';
    if ((this.list as any).query) {
      (this.list as any).query.sorting = '';
    }
    
    // Show notification to user
    this.notificationService.show({
      content: 'Sorting failed. Data has been reloaded without sorting.',
      type: { style: 'warning', icon: true },
      position: { horizontal: 'center', vertical: 'top' },
      animation: { type: 'slide', duration: 400 },
      hideAfter: 4000
    });
    
    // Reload data without sorting
    this.list.get();
  }

  // Field mapping for backend compatibility
  private mapFieldNameForBackend(fieldName: string): string {
    // Map Kendo Grid field names to backend expected field names
    // The backend expects the full navigation property path for FinanceWithNavigationProperties
    const fieldMappings: { [key: string]: string } = {
      'finance.nameE': 'finance.nameE',
      'finance.myDate': 'finance.myDate', 
      'finance.isActive': 'finance.isActive',
      'finance.myDecimal': 'finance.myDecimal',
      'finance.mytime': 'finance.mytime',
      'finance.myFileId': 'finance.myFileId',
      'department.nameEn': 'department.nameEn' // Map to department navigation property
    };

    const mappedField = fieldMappings[fieldName];
    if (mappedField) {
      return mappedField;
    }
    
    return fieldName;
  }

  // Check if a field is sortable (some fields might not be sortable in the backend)
  private isFieldSortable(fieldName: string): boolean {
    const sortableFields = [
      'finance.nameE',
      'finance.myDate', 
      'finance.isActive',
      'finance.myDecimal',
      'finance.mytime',
      'finance.myFileId',
      'department.nameEn'
    ];
    
    return sortableFields.includes(fieldName);
  }

  // Test method to verify sorting is working
  testSorting(): void {
    console.log('=== TESTING SORTING FUNCTIONALITY ===');
  }

  // Override the search method to ensure proper state management
  search(): void {
    // Ensure sorting state is preserved during search
    this.list.get();
  }

  // Override clearFilters to reset sorting state
  clearFilters(): void {
    // Call parent clearFilters method
    super.clearFilters();
    
    // Reset sorting when clearing filters
    this.sort = [];
    (this.list as any).sorting = '';
    (this.list as any).sortKey = '';
    if ((this.list as any).query) {
      (this.list as any).query.sorting = '';
    }
  }

  onColumnResize(event: any): void {
    console.log('Column resized:', event.column?.field, 'New width:', event.newWidth);
  }

  onColumnReorder(event: any): void {
    console.log('Columns reordered:', event.columns);
  }

  onSelectionChange(selection: any): void {
    // Track the currently selected row
    if (selection && selection.selectedRows && selection.selectedRows.length > 0) {
      this.currentlySelectedRow = selection.selectedRows[0] as FinanceWithNavigationPropertiesDto;
    } else {
      this.currentlySelectedRow = null;
    }
  }

  downloadFile(fileId: string, event: Event): void {
    event.preventDefault();
    
    if (!fileId) {
      console.warn('No file ID provided for download');
      return;
    }

    // Use the proper service method for downloading files
    this.service.downloadFile(fileId);
  }

  onRowClick(event: any): void {
    if (event && event.dataItem) {
      this.currentlySelectedRow = event.dataItem as FinanceWithNavigationPropertiesDto;
    }
  }

  onCellClick(event: any): void {
    console.log('=== CELL CLICK EVENT DEBUG ===');
  }

  onCellDoubleClick(event: any): void {
    if (event && event.dataItem) {
      this.selectedRecord = event.dataItem as FinanceWithNavigationPropertiesDto;
      this.showActionPopup = true;
    } else {
      console.warn('No dataItem found in cell double-click event');
    }
  }

  onRowDoubleClick(event: any): void {
    if (event && event.dataItem) {
      this.selectedRecord = event.dataItem as FinanceWithNavigationPropertiesDto;
      this.showActionPopup = true;
    } else {
      console.warn('No dataItem found in double-click event');
    }
  }

  closeActionPopup(): void {
    this.showActionPopup = false;
    this.selectedRecord = null;
  }

  editRecord(): void {
    if (this.selectedRecord) {
      this.update(this.selectedRecord);
      this.closeActionPopup();
    } else {
      console.warn('No selectedRecord to edit');
    }
  }

  deleteRecord(): void {
    if (this.selectedRecord) {
      this.delete(this.selectedRecord);
      this.closeActionPopup();
    }
  }

  onBackdropClick(event: Event): void {
    if (event.target === event.currentTarget) {
      this.closeActionPopup();
    }
  }

  editRecordDirect(record: FinanceWithNavigationPropertiesDto): void {
    this.update(record);
  }

  deleteRecordDirect(record: FinanceWithNavigationPropertiesDto): void {
    // Use the existing delete method which already has proper confirmation
    this.delete(record);
  }

  // Notification methods
  showSuccessNotification(message: string): void {
    this.notificationService.show({
      content: message,
      type: { style: 'success', icon: true },
      position: { horizontal: 'center', vertical: 'top' },
      animation: { type: 'slide', duration: 400 },
      hideAfter: 3000
    });
  }

  showCreateSuccessNotification(): void {
    this.showSuccessNotification('Finance record created successfully!');
  }

  showUpdateSuccessNotification(): void {
    this.showSuccessNotification('Finance record updated successfully!');
  }

  showDeleteSuccessNotification(): void {
    this.showSuccessNotification('Finance record deleted successfully!');
  }

  // Kendo Excel Export Methods
  exportToExcelKendo(): void {
    try {
      this.kendoExcelService.exportToExcel(
        this.service.data.items || [],
        this.excelColumns,
        {
          fileName: 'Finance_Export.xlsx',
          sheetName: 'Finance Data',
          includeHeaders: true,
          customFormatting: true,
          freezeFirstRow: true,
          autoFilter: true
        }
      );
      
      this.showSuccessNotification('Excel file exported successfully!');
    } catch (error) {
      console.error('Error exporting to Excel:', error);
      this.notificationService.show({
        content: 'Error exporting to Excel. Please try again.',
        type: { style: 'error', icon: true },
        position: { horizontal: 'center', vertical: 'top' },
        animation: { type: 'slide', duration: 400 },
        hideAfter: 3000
      });
    }
  }

  exportToExcelWithCustomStyling(): void {
    try {
      this.kendoExcelService.exportWithCustomStyling(
        this.service.data.items || [],
        this.excelColumns,
        'Finance_Styled_Export.xlsx'
      );
      
      this.showSuccessNotification('Styled Excel file exported successfully!');
    } catch (error) {
      console.error('Error exporting styled Excel:', error);
      this.notificationService.show({
        content: 'Error exporting styled Excel. Please try again.',
        type: { style: 'error', icon: true },
        position: { horizontal: 'center', vertical: 'top' },
        animation: { type: 'slide', duration: 400 },
        hideAfter: 3000
      });
    }
  }

  exportGridToExcel(gridComponent: any): void {
    try {
      this.kendoExcelService.exportGridWithFormatting(
        gridComponent,
        'Finance_Grid_Export.xlsx',
        {
          customFormatting: true,
          freezeFirstRow: true,
          autoFilter: true
        }
      );
      
      this.showSuccessNotification('Grid exported to Excel successfully!');
    } catch (error) {
      console.error('Error exporting grid to Excel:', error);
      this.notificationService.show({
        content: 'Error exporting grid to Excel. Please try again.',
        type: { style: 'error', icon: true },
        position: { horizontal: 'center', vertical: 'top' },
        animation: { type: 'slide', duration: 400 },
        hideAfter: 3000
      });
    }
  }

}
