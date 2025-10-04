import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ExcelExportModule } from '@progress/kendo-angular-excel-export';

import {
  SVGIcon,
  cartIcon,
  anchorIcon,
  codeIcon,
} from "@progress/kendo-svg-icons";
import { KENDO_BUTTONS } from "@progress/kendo-angular-buttons";

import {
  InputFillMode,
  InputRounded,
  InputSize,
  KENDO_INPUTS,
} from "@progress/kendo-angular-inputs";
import {
  NgbDateAdapter,
  NgbTimeAdapter,
  NgbCollapseModule,
  NgbDatepickerModule,
  NgbTimepickerModule,
  NgbDropdownModule,
} from '@ng-bootstrap/ng-bootstrap';
import { NgxValidateCoreModule } from '@ngx-validate/core';
import { NgxDatatableModule } from '@swimlane/ngx-datatable';
import { ListService, LocalizationPipe, PermissionDirective } from '@abp/ng.core';
import {
  DateAdapter,
  TimeAdapter,
  NgxDatatableDefaultDirective,
  NgxDatatableListDirective,
} from '@abp/ng.theme.shared';
import { PageComponent, PageToolbarContainerComponent } from '@abp/ng.components/page';
import {
  AdvancedEntityFiltersComponent,
  AdvancedEntityFiltersFormComponent,
} from '@volo/abp.commercial.ng.ui';
import { DepartmentViewService } from '../services/department.service';
import { DepartmentDetailViewService } from '../services/department-detail.service';
import { DepartmentDetailModalComponent } from './department-detail.component';
import {
  AbstractDepartmentComponent,
  ChildTabDependencies,
  ChildComponentDependencies,
} from './department.abstract.component';
import { AdvancedKendoExcelService, ExcelColumnDefinition } from '../../../shared/services/advanced-kendo-excel.service';

@Component({
  selector: 'app-department',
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
    NgxDatatableModule,
    ExcelExportModule,
    NgxDatatableDefaultDirective,
    NgxDatatableListDirective,
    PermissionDirective,
    LocalizationPipe,
    PageComponent,
    PageToolbarContainerComponent,
    AdvancedEntityFiltersComponent,
    AdvancedEntityFiltersFormComponent,

    DepartmentDetailModalComponent,
    ...ChildComponentDependencies,
    KENDO_BUTTONS,KENDO_INPUTS,
  ],
  providers: [
    ListService,
    DepartmentViewService,
    DepartmentDetailViewService,
    { provide: NgbDateAdapter, useClass: DateAdapter },
    { provide: NgbTimeAdapter, useClass: TimeAdapter },
  ],
  templateUrl: './department.component.html',
  styles: `
    ::ng-deep.datatable-row-detail {
      background: transparent !important;
    }
  `,
})
export class DepartmentComponent extends AbstractDepartmentComponent {
  private readonly kendoExcelService = inject(AdvancedKendoExcelService);

  public svgCart: SVGIcon = cartIcon;
  public svgAnchor: SVGIcon = anchorIcon;
  public svgCode: SVGIcon = codeIcon;

  public size: InputSize = "medium";
  public rounded: InputRounded = "medium";
  public fillMode: InputFillMode = "solid";

  // Excel export columns definition for departments
  excelColumns: ExcelColumnDefinition[] = [
    { field: 'nameEn', title: 'Name (English)', width: 200, type: 'text' },
    { field: 'nameAr', title: 'Name (Arabic)', width: 200, type: 'text' }
  ];

  // Kendo Excel Export Methods for Departments
  exportToExcelKendo(): void {
    try {
      const dataToExport = this.service.data.items || [];
      console.log('Exporting departments data:', dataToExport);
      console.log('Excel columns definition:', this.excelColumns);
      
      this.kendoExcelService.exportToExcel(
        dataToExport,
        this.excelColumns,
        {
          fileName: 'Departments_Export.xlsx',
          sheetName: 'Departments Data',
          includeHeaders: true,
          customFormatting: true,
          freezeFirstRow: true,
          autoFilter: true
        }
      );
    } catch (error) {
      console.error('Error exporting departments to Excel:', error);
    }
  }

  exportToExcelWithCustomStyling(): void {
    try {
      this.kendoExcelService.exportWithCustomStyling(
        this.service.data.items || [],
        this.excelColumns,
        'Departments_Styled_Export.xlsx'
      );
    } catch (error) {
      console.error('Error exporting styled departments Excel:', error);
    }
  }
}
