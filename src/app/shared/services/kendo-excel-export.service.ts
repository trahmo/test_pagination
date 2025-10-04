import { Injectable } from '@angular/core';
import { ExcelExportData, Workbook } from '@progress/kendo-angular-excel-export';
import { saveAs } from 'file-saver';

export interface ExcelExportOptions {
  fileName?: string;
  sheetName?: string;
  includeHeaders?: boolean;
  columnWidths?: number[];
  customFormatting?: boolean;
}

export interface ExcelColumn {
  field: string;
  title: string;
  width?: number;
  format?: string;
  type?: 'text' | 'number' | 'date' | 'boolean';
}

@Injectable({
  providedIn: 'root'
})
export class KendoExcelExportService {

  /**
   * Export data to Excel using Kendo Excel Export
   * @param data Array of objects to export
   * @param columns Column definitions
   * @param options Export options
   */
  exportToExcel(
    data: any[],
    columns: ExcelColumn[],
    options: ExcelExportOptions = {}
  ): void {
    const {
      fileName = 'export.xlsx',
      sheetName = 'Sheet1',
      includeHeaders = true,
      columnWidths = [],
      customFormatting = false
    } = options;

    // Prepare the data for Kendo Excel Export
    const excelData: ExcelExportData = {
      data: this.prepareDataForExport(data, columns)
    };

    // Create and save the Excel file
    this.createAndSaveExcel(excelData, fileName, sheetName, includeHeaders, customFormatting).catch(error => {
      console.error('Error in createAndSaveExcel:', error);
    });
  }

  /**
   * Export Kendo Grid data to Excel
   * @param gridComponent Kendo Grid component reference
   * @param fileName Optional custom file name
   */
  exportGridToExcel(gridComponent: any, fileName: string = 'grid-export.xlsx'): void {
    if (gridComponent && gridComponent.saveAsExcel) {
      gridComponent.saveAsExcel({
        fileName: fileName,
        allPages: true
      });
    } else {
      console.warn('Grid component does not have saveAsExcel method or is not a valid Kendo Grid');
    }
  }

  /**
   * Export data with custom formatting
   * @param data Array of objects to export
   * @param columns Column definitions with formatting
   * @param fileName File name for export
   */
  exportWithFormatting(
    data: any[],
    columns: ExcelColumn[],
    fileName: string = 'formatted-export.xlsx'
  ): void {
    this.exportToExcel(data, columns, {
      fileName,
      customFormatting: true,
      includeHeaders: true
    });
  }

  private prepareDataForExport(data: any[], columns: ExcelColumn[]): any[] {
    return data.map(item => {
      const exportItem: any = {};
      columns.forEach(column => {
        const value = this.getNestedValue(item, column.field);
        exportItem[column.title] = this.formatValue(value, column);
      });
      return exportItem;
    });
  }

  private prepareColumnsForExport(columns: ExcelColumn[], columnWidths: number[]): any[] {
    return columns.map((column, index) => ({
      autoWidth: !columnWidths[index],
      width: columnWidths[index] || column.width || 100,
      field: column.title,
      title: column.title
    }));
  }

  private async createAndSaveExcel(
    excelData: ExcelExportData,
    fileName: string,
    sheetName: string,
    includeHeaders: boolean,
    customFormatting: boolean
  ): Promise<void> {
    try {
      // Convert data to proper Kendo Workbook format
      const rows = excelData.data.map((row: any) => {
        if (row.cells) {
          // Header row format
          return { cells: row.cells };
        } else {
          // Data row format - convert object to cells array
          const cells = Object.values(row).map((value: any) => ({ value }));
          return { cells };
        }
      });

      // Create a proper Kendo Workbook
      const workbook = new Workbook({
        sheets: [{
          name: sheetName,
          rows: rows
        }]
      });

      // Save the workbook
      await this.saveWorkbook(workbook, fileName);
    } catch (error) {
      console.error('Error creating Excel file:', error);
      // Fallback to CSV export
      this.fallbackToCSV(excelData, fileName);
    }
  }

  private async saveWorkbook(workbook: Workbook, fileName: string): Promise<void> {
    try {
      // Use Kendo's Workbook toDataURL method and save as file
      const dataURL = await workbook.toDataURL();
      const link = document.createElement('a');
      link.href = dataURL;
      link.download = fileName;
      link.click();
    } catch (error) {
      console.error('Error saving Excel file:', error);
      // Fallback to CSV export
      this.fallbackToCSV({ data: [] }, fileName);
    }
  }

  private fallbackToCSV(excelData: ExcelExportData, fileName: string): void {
    const csvContent = this.convertToCSV(excelData);
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    saveAs(blob, fileName.replace('.xlsx', '.csv'));
  }

  private convertToCSV(excelData: ExcelExportData): string {
    const rows = excelData.data || [];
    
    return rows.map((row: any) => {
      if (row.cells) {
        return row.cells.map((cell: any) => `"${cell.value || ''}"`).join(',');
      }
      return Object.values(row).map((value: any) => `"${value || ''}"`).join(',');
    }).join('\n');
  }

  private getNestedValue(obj: any, path: string): any {
    return path.split('.').reduce((current, key) => current?.[key], obj);
  }

  private formatValue(value: any, column: ExcelColumn): any {
    if (value === null || value === undefined) {
      return '';
    }

    switch (column.type) {
      case 'date':
        return value instanceof Date ? value.toLocaleDateString() : value;
      case 'number':
        return typeof value === 'number' ? value : parseFloat(value) || 0;
      case 'boolean':
        return value ? 'Yes' : 'No';
      default:
        return String(value);
    }
  }
}
