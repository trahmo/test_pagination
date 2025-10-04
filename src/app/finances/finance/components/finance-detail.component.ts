import { ChangeDetectionStrategy, Component, inject, OnInit } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { NgxValidateCoreModule } from '@ngx-validate/core';
import { LocalizationPipe, AutofocusDirective } from '@abp/ng.core';
import {
  DateAdapter,
  TimeAdapter,
  ModalComponent,
  ModalCloseDirective,
  ButtonComponent,
} from '@abp/ng.theme.shared';

// import { LookupSelectComponent } from '@volo/abp.commercial.ng.ui';

import {
  NgbNavModule,
  NgbDatepickerModule,
  NgbTimepickerModule,
  NgbDateAdapter,
  NgbTimeAdapter,
} from '@ng-bootstrap/ng-bootstrap';
import { FinanceDetailViewService } from '../services/finance-detail.service';

import { FormsModule } from "@angular/forms";
import {
  InputFillMode,
  InputRounded,
  InputSize,
  KENDO_INPUTS,CheckBoxRounded,
} from "@progress/kendo-angular-inputs";
import { KENDO_BUTTONS } from '@progress/kendo-angular-buttons';
import { ConfiguratorComponent } from "../../../configurator.component";
import { KENDO_LABELS } from "@progress/kendo-angular-label";
import {
  DateInputFillMode,
  DateInputRounded,
  DateInputSize,
  KENDO_DATEINPUTS,
} from "@progress/kendo-angular-dateinputs";
import { KENDO_DROPDOWNS } from "@progress/kendo-angular-dropdowns";

@Component({
  selector: 'app-finance-detail-modal',
  changeDetection: ChangeDetectionStrategy.Default,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    NgbDatepickerModule,
    NgbTimepickerModule,
    NgbNavModule,
    NgxValidateCoreModule,
    ModalCloseDirective,
    LocalizationPipe,
    ModalComponent,
    ButtonComponent,
    //LookupSelectComponent,
    KENDO_BUTTONS,KENDO_LABELS,
    KENDO_INPUTS,KENDO_DATEINPUTS,KENDO_DROPDOWNS
  ],
  providers: [
    { provide: NgbDateAdapter, useClass: DateAdapter },
    { provide: NgbTimeAdapter, useClass: TimeAdapter },
  ],
  templateUrl: './finance-detail.component.html',
  styles: [],
})
export class FinanceDetailModalComponent implements OnInit {
  public readonly service = inject(FinanceDetailViewService);
  
  // Department combobox properties
  departmentData: any[] = [];
  departmentLoading = false;
  departmentFilter = '';

  // Kendo component properties
  size: InputSize = 'medium';
  rounded: InputRounded = 'medium';
  fillMode: InputFillMode = 'solid';

  onDateChange(value: any) {
    // Convert if you want yyyy-MM-dd:
    const formatted = `${value.year}-${String(value.month).padStart(2, '0')}-${String(value.day).padStart(2, '0')}`;
  }

  loadDepartments() {
    this.departmentLoading = true;
    this.service.getDepartmentLookup({
      filter: this.departmentFilter,
      skipCount: 0,
      maxResultCount: 100
    }).subscribe({
      next: (response) => {
        this.departmentData = response.items.map(item => ({
          id: typeof item.id === 'string' ? parseInt(item.id, 10) : item.id,
          text: item.displayName || `Department ${item.id}`
        }));
        this.departmentLoading = false;
        
        // If we're in edit mode and have a selected department, ensure it's in the data
        if (this.service.selected?.finance?.departmentId && this.departmentData.length > 0) {
          const selectedDeptId = this.service.selected.finance.departmentId;
          const isSelectedDeptInData = this.departmentData.some(dept => dept.id === selectedDeptId);
          
          if (!isSelectedDeptInData) {
            // If the selected department is not in the current data, add it
            this.departmentData.unshift({
              id: selectedDeptId,
              text: `Department ${selectedDeptId}` // Fallback text
            });
          }
        }
        this.updateComboboxValue();
      },
      error: (error) => {
        console.error('Error loading departments:', error);
        this.departmentLoading = false;
      }
    });
  }

  onDepartmentFilterChange(filter: string) {
    this.departmentFilter = filter;
    this.loadDepartments();
  }

  onDepartmentValueChange(value: any) {
    // Ensure the value is properly set in the form
    if (this.service.form) {
      this.service.form.patchValue({ departmentId: value });
    }
  }

  onDepartmentOpen() {
    console.log('Department combobox opened');
  }

  onDepartmentClose() {
    console.log('Department combobox closed');
  }

  updateComboboxValue() {
    if (this.service.form && this.service.selected?.finance?.departmentId) {
      const selectedDeptId = this.service.selected.finance.departmentId;
      const valueToSet = typeof selectedDeptId === 'string' ? parseInt(selectedDeptId, 10) : selectedDeptId;
      
      // Check if the value exists in the data
      const foundDept = this.departmentData.find(dept => dept.id === valueToSet);
      
      if (foundDept) {
        // Use setTimeout to ensure the DOM is updated
        setTimeout(() => {
          this.service.form.patchValue({ departmentId: valueToSet });
        }, 0);
      }
    }
  }

  ngOnInit() {
    this.service.onFormReady = () => {
      this.loadDepartmentsForEdit();
      
      if (this.service.form) {
        this.service.form.get('departmentId')?.valueChanges.subscribe(value => {
        });
      }
    };
    this.loadDepartments();
  }

  loadDepartmentsForEdit() {
    // If we're editing and have a departmentId, load departments and ensure the selected one is included
    if (this.service.selected?.finance?.departmentId) {
      const selectedDeptId = this.service.selected.finance.departmentId;
      
      // First, try to load all departments
      this.departmentLoading = true;
      this.service.getDepartmentLookup({
        filter: '',
        skipCount: 0,
        maxResultCount: 1000 // Load more to ensure we get the selected one
      }).subscribe({
        next: (response) => {
          this.departmentData = response.items.map(item => ({
            id: typeof item.id === 'string' ? parseInt(item.id, 10) : item.id,
            text: item.displayName || `Department ${item.id}`
          }));
          
          // Check if the selected department is in the data
          const isSelectedDeptInData = this.departmentData.some(dept => dept.id === selectedDeptId);
          if (!isSelectedDeptInData) {
            // If not found, add it to the beginning of the list
            this.departmentData.unshift({
              id: selectedDeptId,
              text: `Department ${selectedDeptId}` // Fallback text
            });
          }
          this.departmentLoading = false;
          this.updateComboboxValue();
        },
        error: (error) => {
          console.error('Error loading departments for edit:', error);
          this.departmentLoading = false;
        }
      });
    } else {
      this.loadDepartments();
    }
  }
}