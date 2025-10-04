import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ExcelExportModule } from '@progress/kendo-angular-excel-export';
import { GridModule, GridComponent, ColumnComponent } from '@progress/kendo-angular-grid';
import { NotificationModule, NotificationService, NotificationContainerComponent } from '@progress/kendo-angular-notification';
import { AdvancedKendoExcelService, ExcelColumnDefinition } from '../services/advanced-kendo-excel.service';

interface SampleData {
  id: number;
  name: string;
  email: string;
  department: string;
  salary: number;
  hireDate: Date;
  isActive: boolean;
  performance: number;
}

@Component({
  selector: 'app-excel-export-demo',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ExcelExportModule,
    GridModule,
    GridComponent,
    ColumnComponent,
    NotificationModule,
    NotificationContainerComponent
  ],
  template: `
    <div class="container-fluid">
      <div class="row">
        <div class="col-12">
          <div class="card">
            <div class="card-header">
              <h4 class="card-title">Kendo Excel Export Demo</h4>
              <p class="card-subtitle">Demonstrates various Excel export features using Kendo UI</p>
            </div>
            <div class="card-body">
              
              <!-- Export Buttons -->
              <div class="mb-4">
                <h5>Export Options:</h5>
                <div class="btn-group" role="group">
                  <button 
                    class="btn btn-primary" 
                    (click)="exportBasicExcel()"
                    [disabled]="isExporting">
                    <i class="fa fa-file-excel-o me-1"></i>
                    Basic Export
                  </button>
                  
                  <button 
                    class="btn btn-success" 
                    (click)="exportStyledExcel()"
                    [disabled]="isExporting">
                    <i class="fa fa-paint-brush me-1"></i>
                    Styled Export
                  </button>
                  
                  <button 
                    class="btn btn-info" 
                    (click)="exportCustomFormatting()"
                    [disabled]="isExporting">
                    <i class="fa fa-magic me-1"></i>
                    Custom Formatting
                  </button>
                  
                  <button 
                    class="btn btn-warning" 
                    (click)="exportGridToExcel()"
                    [disabled]="isExporting">
                    <i class="fa fa-table me-1"></i>
                    Export Grid
                  </button>
                  
                  <button 
                    class="btn btn-secondary" 
                    (click)="exportFilteredData()"
                    [disabled]="isExporting">
                    <i class="fa fa-filter me-1"></i>
                    Export Filtered
                  </button>
                </div>
              </div>

              <!-- Filters -->
              <div class="row mb-4">
                <div class="col-md-3">
                  <label class="form-label">Filter by Department:</label>
                  <select class="form-select" [(ngModel)]="selectedDepartment" (change)="filterData()">
                    <option value="">All Departments</option>
                    <option value="IT">IT</option>
                    <option value="HR">HR</option>
                    <option value="Finance">Finance</option>
                    <option value="Marketing">Marketing</option>
                  </select>
                </div>
                <div class="col-md-3">
                  <label class="form-label">Filter by Status:</label>
                  <select class="form-select" [(ngModel)]="selectedStatus" (change)="filterData()">
                    <option value="">All Status</option>
                    <option value="true">Active</option>
                    <option value="false">Inactive</option>
                  </select>
                </div>
                <div class="col-md-3">
                  <label class="form-label">Min Salary:</label>
                  <input 
                    type="number" 
                    class="form-control" 
                    [(ngModel)]="minSalary" 
                    (input)="filterData()"
                    placeholder="Enter minimum salary">
                </div>
                <div class="col-md-3">
                  <label class="form-label">Max Salary:</label>
                  <input 
                    type="number" 
                    class="form-control" 
                    [(ngModel)]="maxSalary" 
                    (input)="filterData()"
                    placeholder="Enter maximum salary">
                </div>
              </div>

              <!-- Data Grid -->
              <div class="mb-3">
                <h6>Sample Data ({{ filteredData.length }} records)</h6>
                <kendo-grid 
                  #sampleGrid
                  [data]="filteredData" 
                  [height]="400"
                  [pageable]="true"
                  [pageSize]="10"
                  [sortable]="true"
                  [filterable]="true"
                  [groupable]="true">
                  
                  <kendo-grid-column field="id" title="ID" width="80"></kendo-grid-column>
                  <kendo-grid-column field="name" title="Name" width="150"></kendo-grid-column>
                  <kendo-grid-column field="email" title="Email" width="200"></kendo-grid-column>
                  <kendo-grid-column field="department" title="Department" width="120"></kendo-grid-column>
                  <kendo-grid-column field="salary" title="Salary" width="100" format="{0:c}"></kendo-grid-column>
                  <kendo-grid-column field="hireDate" title="Hire Date" width="120" format="{0:d}"></kendo-grid-column>
                  <kendo-grid-column field="isActive" title="Active" width="80">
                    <ng-template kendoGridCellTemplate let-dataItem="dataItem">
                      <span [class]="dataItem.isActive ? 'badge bg-success' : 'badge bg-danger'">
                        {{ dataItem.isActive ? 'Yes' : 'No' }}
                      </span>
                    </ng-template>
                  </kendo-grid-column>
                  <kendo-grid-column field="performance" title="Performance" width="120">
                    <ng-template kendoGridCellTemplate let-dataItem="dataItem">
                      <div class="progress" style="height: 20px;">
                        <div 
                          class="progress-bar" 
                          [class]="getPerformanceClass(dataItem.performance)"
                          [style.width.%]="dataItem.performance">
                          {{ dataItem.performance }}%
                        </div>
                      </div>
                    </ng-template>
                  </kendo-grid-column>
                </kendo-grid>
              </div>

              <!-- Export Statistics -->
              <div class="row">
                <div class="col-md-6">
                  <div class="card bg-light">
                    <div class="card-body">
                      <h6 class="card-title">Export Statistics</h6>
                      <ul class="list-unstyled mb-0">
                        <li><strong>Total Records:</strong> {{ sampleData.length }}</li>
                        <li><strong>Filtered Records:</strong> {{ filteredData.length }}</li>
                        <li><strong>Active Employees:</strong> {{ getActiveCount() }}</li>
                        <li><strong>Average Salary:</strong> {{ getAverageSalary() | currency }}</li>
                      </ul>
                    </div>
                  </div>
                </div>
                <div class="col-md-6">
                  <div class="card bg-light">
                    <div class="card-body">
                      <h6 class="card-title">Column Definitions</h6>
                      <ul class="list-unstyled mb-0">
                        <li *ngFor="let col of excelColumns">
                          <strong>{{ col.title }}:</strong> {{ col.type }} ({{ col.width }}px)
                        </li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>

            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Notification Container -->
    <kendo-notification-container></kendo-notification-container>
  `,
  styles: [`
    .btn-group .btn {
      margin-right: 5px;
    }
    .progress {
      background-color: #e9ecef;
    }
    .card {
      box-shadow: 0 0.125rem 0.25rem rgba(0, 0, 0, 0.075);
    }
  `]
})
export class ExcelExportDemoComponent {
  private readonly kendoExcelService = inject(AdvancedKendoExcelService);
  private readonly notificationService = inject(NotificationService);

  isExporting = false;
  selectedDepartment = '';
  selectedStatus = '';
  minSalary: number | null = null;
  maxSalary: number | null = null;

  // Sample data
  sampleData: SampleData[] = [
    { id: 1, name: 'John Doe', email: 'john.doe@company.com', department: 'IT', salary: 75000, hireDate: new Date('2020-01-15'), isActive: true, performance: 85 },
    { id: 2, name: 'Jane Smith', email: 'jane.smith@company.com', department: 'HR', salary: 65000, hireDate: new Date('2019-03-22'), isActive: true, performance: 92 },
    { id: 3, name: 'Mike Johnson', email: 'mike.johnson@company.com', department: 'Finance', salary: 80000, hireDate: new Date('2021-06-10'), isActive: false, performance: 78 },
    { id: 4, name: 'Sarah Wilson', email: 'sarah.wilson@company.com', department: 'Marketing', salary: 70000, hireDate: new Date('2020-11-05'), isActive: true, performance: 88 },
    { id: 5, name: 'David Brown', email: 'david.brown@company.com', department: 'IT', salary: 85000, hireDate: new Date('2018-09-12'), isActive: true, performance: 95 },
    { id: 6, name: 'Lisa Davis', email: 'lisa.davis@company.com', department: 'HR', salary: 60000, hireDate: new Date('2022-02-28'), isActive: true, performance: 82 },
    { id: 7, name: 'Tom Miller', email: 'tom.miller@company.com', department: 'Finance', salary: 72000, hireDate: new Date('2021-08-14'), isActive: false, performance: 75 },
    { id: 8, name: 'Amy Garcia', email: 'amy.garcia@company.com', department: 'Marketing', salary: 68000, hireDate: new Date('2020-04-18'), isActive: true, performance: 90 },
    { id: 9, name: 'Chris Lee', email: 'chris.lee@company.com', department: 'IT', salary: 90000, hireDate: new Date('2017-12-03'), isActive: true, performance: 96 },
    { id: 10, name: 'Emma Taylor', email: 'emma.taylor@company.com', department: 'HR', salary: 62000, hireDate: new Date('2021-10-20'), isActive: true, performance: 87 }
  ];

  filteredData: SampleData[] = [...this.sampleData];

  // Excel column definitions with various formatting options
  excelColumns: ExcelColumnDefinition[] = [
    { field: 'id', title: 'Employee ID', width: 100, type: 'number', alignment: 'center' },
    { field: 'name', title: 'Full Name', width: 150, type: 'text', bold: true },
    { field: 'email', title: 'Email Address', width: 200, type: 'text' },
    { field: 'department', title: 'Department', width: 120, type: 'text', backgroundColor: '#E3F2FD' },
    { field: 'salary', title: 'Annual Salary', width: 120, type: 'currency', alignment: 'right', backgroundColor: '#F3E5F5' },
    { field: 'hireDate', title: 'Hire Date', width: 120, type: 'date', alignment: 'center' },
    { field: 'isActive', title: 'Status', width: 80, type: 'boolean', alignment: 'center', backgroundColor: '#E8F5E8' },
    { field: 'performance', title: 'Performance %', width: 120, type: 'number', alignment: 'center', backgroundColor: '#FFF3E0' }
  ];

  // Export methods
  exportBasicExcel(): void {
    this.isExporting = true;
    try {
      this.kendoExcelService.exportToExcel(
        this.filteredData,
        this.excelColumns,
        {
          fileName: 'Employee_Data_Basic.xlsx',
          sheetName: 'Employee Data',
          includeHeaders: true,
          customFormatting: false
        }
      );
      this.showSuccessNotification('Basic Excel file exported successfully!');
    } catch (error) {
      this.showErrorNotification('Error exporting basic Excel file');
    } finally {
      this.isExporting = false;
    }
  }

  exportStyledExcel(): void {
    this.isExporting = true;
    try {
      this.kendoExcelService.exportWithCustomStyling(
        this.filteredData,
        this.excelColumns,
        'Employee_Data_Styled.xlsx'
      );
      this.showSuccessNotification('Styled Excel file exported successfully!');
    } catch (error) {
      this.showErrorNotification('Error exporting styled Excel file');
    } finally {
      this.isExporting = false;
    }
  }

  exportCustomFormatting(): void {
    this.isExporting = true;
    try {
      // Create custom columns with advanced formatting
      const customColumns: ExcelColumnDefinition[] = [
        { field: 'id', title: 'ID', width: 80, type: 'number', alignment: 'center', backgroundColor: '#FFEBEE' },
        { field: 'name', title: 'Employee Name', width: 180, type: 'text', bold: true, backgroundColor: '#E3F2FD' },
        { field: 'department', title: 'Department', width: 130, type: 'text', backgroundColor: '#F3E5F5' },
        { field: 'salary', title: 'Salary (USD)', width: 130, type: 'currency', alignment: 'right', backgroundColor: '#E8F5E8' },
        { field: 'hireDate', title: 'Hire Date', width: 120, type: 'date', alignment: 'center' },
        { field: 'isActive', title: 'Active', width: 80, type: 'boolean', alignment: 'center' },
        { field: 'performance', title: 'Performance', width: 120, type: 'number', alignment: 'center', backgroundColor: '#FFF3E0' }
      ];

      this.kendoExcelService.exportToExcel(
        this.filteredData,
        customColumns,
        {
          fileName: 'Employee_Data_Custom_Formatting.xlsx',
          sheetName: 'Employee Data',
          includeHeaders: true,
          customFormatting: true,
          freezeFirstRow: true,
          autoFilter: true
        }
      );
      this.showSuccessNotification('Custom formatted Excel file exported successfully!');
    } catch (error) {
      this.showErrorNotification('Error exporting custom formatted Excel file');
    } finally {
      this.isExporting = false;
    }
  }

  exportGridToExcel(): void {
    this.isExporting = true;
    try {
      // This would work with a grid component reference
      // For demo purposes, we'll export the filtered data
      this.kendoExcelService.exportToExcel(
        this.filteredData,
        this.excelColumns,
        {
          fileName: 'Employee_Data_Grid_Export.xlsx',
          sheetName: 'Employee Data',
          includeHeaders: true,
          customFormatting: true,
          freezeFirstRow: true,
          autoFilter: true
        }
      );
      this.showSuccessNotification('Grid data exported to Excel successfully!');
    } catch (error) {
      this.showErrorNotification('Error exporting grid data to Excel');
    } finally {
      this.isExporting = false;
    }
  }

  exportFilteredData(): void {
    this.isExporting = true;
    try {
      const fileName = this.getFilteredFileName();
      this.kendoExcelService.exportToExcel(
        this.filteredData,
        this.excelColumns,
        {
          fileName: fileName,
          sheetName: 'Filtered Employee Data',
          includeHeaders: true,
          customFormatting: true,
          freezeFirstRow: true,
          autoFilter: true
        }
      );
      this.showSuccessNotification(`Filtered data exported to ${fileName} successfully!`);
    } catch (error) {
      this.showErrorNotification('Error exporting filtered data');
    } finally {
      this.isExporting = false;
    }
  }

  // Filter methods
  filterData(): void {
    this.filteredData = this.sampleData.filter(item => {
      const departmentMatch = !this.selectedDepartment || item.department === this.selectedDepartment;
      const statusMatch = !this.selectedStatus || item.isActive.toString() === this.selectedStatus;
      const minSalaryMatch = !this.minSalary || item.salary >= this.minSalary;
      const maxSalaryMatch = !this.maxSalary || item.salary <= this.maxSalary;
      
      return departmentMatch && statusMatch && minSalaryMatch && maxSalaryMatch;
    });
  }

  // Utility methods
  getPerformanceClass(performance: number): string {
    if (performance >= 90) return 'bg-success';
    if (performance >= 80) return 'bg-warning';
    return 'bg-danger';
  }

  getActiveCount(): number {
    return this.filteredData.filter(item => item.isActive).length;
  }

  getAverageSalary(): number {
    if (this.filteredData.length === 0) return 0;
    const total = this.filteredData.reduce((sum, item) => sum + item.salary, 0);
    return total / this.filteredData.length;
  }

  getFilteredFileName(): string {
    let fileName = 'Employee_Data';
    if (this.selectedDepartment) fileName += `_${this.selectedDepartment}`;
    if (this.selectedStatus) fileName += `_${this.selectedStatus === 'true' ? 'Active' : 'Inactive'}`;
    if (this.minSalary) fileName += `_Min${this.minSalary}`;
    if (this.maxSalary) fileName += `_Max${this.maxSalary}`;
    return `${fileName}.xlsx`;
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

  showErrorNotification(message: string): void {
    this.notificationService.show({
      content: message,
      type: { style: 'error', icon: true },
      position: { horizontal: 'center', vertical: 'top' },
      animation: { type: 'slide', duration: 400 },
      hideAfter: 3000
    });
  }
}
