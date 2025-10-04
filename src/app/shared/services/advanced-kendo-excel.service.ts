import { Injectable } from '@angular/core';
import { ExcelExportData, Workbook } from '@progress/kendo-angular-excel-export';
import { saveAs } from 'file-saver';

export interface AdvancedExcelExportOptions {
  fileName?: string;
  sheetName?: string;
  includeHeaders?: boolean;
  columnWidths?: number[];
  customFormatting?: boolean;
  freezeFirstRow?: boolean;
  autoFilter?: boolean;
  headerStyle?: any;
  dataStyle?: any;
}

export interface ExcelColumnDefinition {
  field: string;
  title: string;
  width?: number;
  format?: string;
  type?: 'text' | 'number' | 'date' | 'boolean' | 'currency';
  alignment?: 'left' | 'center' | 'right';
  backgroundColor?: string;
  fontColor?: string;
  bold?: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class AdvancedKendoExcelService {

  /**
   * Export data to Excel with advanced formatting using Kendo Excel Export
   */
  exportToExcel(
    data: any[],
    columns: ExcelColumnDefinition[],
    options: AdvancedExcelExportOptions = {}
  ): void {
    const {
      fileName = 'export.xlsx',
      sheetName = 'Sheet1',
      includeHeaders = true,
      columnWidths = [],
      customFormatting = true,
      freezeFirstRow = true,
      autoFilter = true
    } = options;

    console.log('AdvancedKendoExcelService - Input data:', data);
    console.log('AdvancedKendoExcelService - Columns:', columns);
    console.log('AdvancedKendoExcelService - Options:', options);

    // Prepare Excel export data
    const excelData = this.prepareExcelData(data, columns, {
      includeHeaders,
      columnWidths,
      customFormatting,
      freezeFirstRow,
      autoFilter
    });

    console.log('AdvancedKendoExcelService - Prepared Excel data:', excelData);

    // Create and save the Excel file
    this.createAndSaveExcel(excelData, fileName).catch(error => {
      console.error('Error in createAndSaveExcel:', error);
    });
  }

  /**
   * Export Kendo Grid with custom formatting
   */
  exportGridWithFormatting(
    gridComponent: any,
    fileName: string = 'grid-export.xlsx',
    customOptions: Partial<AdvancedExcelExportOptions> = {}
  ): void {
    if (!gridComponent || !gridComponent.saveAsExcel) {
      console.warn('Invalid grid component provided');
      return;
    }

    const options = {
      fileName: fileName,
      allPages: true,
      ...customOptions
    };

    gridComponent.saveAsExcel(options);
  }

  /**
   * Export with custom styling and formatting
   */
  exportWithCustomStyling(
    data: any[],
    columns: ExcelColumnDefinition[],
    fileName: string = 'styled-export.xlsx'
  ): void {
    this.exportToExcel(data, columns, {
      fileName,
      customFormatting: true,
      freezeFirstRow: true,
      autoFilter: true,
      headerStyle: {
        backgroundColor: '#4472C4',
        fontColor: '#FFFFFF',
        bold: true
      },
      dataStyle: {
        backgroundColor: '#F2F2F2'
      }
    });
  }

  private prepareExcelData(
    data: any[],
    columns: ExcelColumnDefinition[],
    options: {
      includeHeaders: boolean;
      columnWidths: number[];
      customFormatting: boolean;
      freezeFirstRow: boolean;
      autoFilter: boolean;
    }
  ): ExcelExportData {
    const { includeHeaders, columnWidths, customFormatting } = options;

    // Prepare data rows for Kendo Excel export
    const dataRows = data.map(item => {
      const row: any = {};
      columns.forEach(column => {
        const value = this.getNestedValue(item, column.field);
        row[column.title] = this.formatValue(value, column);
      });
      return row;
    });

    // Prepare header row if needed
    const rows = includeHeaders ? 
      [{ cells: columns.map(col => ({ value: col.title })) }, ...dataRows] :
      dataRows;

    return {
      data: rows
    };
  }

  private async createAndSaveExcel(excelData: ExcelExportData, fileName: string): Promise<void> {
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
          name: 'Sheet1',
          rows: rows
        }]
      });

      // Save the workbook using toDataURL method
      const dataURL = await workbook.toDataURL();
      const link = document.createElement('a');
      link.href = dataURL;
      link.download = fileName;
      link.click();
    } catch (error) {
      console.error('Error creating Excel file:', error);
      // Fallback to CSV export
      this.fallbackToCSV(excelData, fileName);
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

  private getCellStyle(column: ExcelColumnDefinition): any {
    const style: any = {};

    if (column.backgroundColor) {
      style.backgroundColor = column.backgroundColor;
    }

    if (column.fontColor) {
      style.color = column.fontColor;
    }

    if (column.bold) {
      style.fontWeight = 'bold';
    }

    if (column.alignment) {
      style.textAlign = column.alignment;
    }

    return style;
  }

  private getNestedValue(obj: any, path: string): any {
    return path.split('.').reduce((current, key) => current?.[key], obj);
  }

  private formatValue(value: any, column: ExcelColumnDefinition): any {
    if (value === null || value === undefined) {
      return '';
    }

    switch (column.type) {
      case 'date':
        return value instanceof Date ? value.toLocaleDateString() : value;
      case 'number':
        return typeof value === 'number' ? value : parseFloat(value) || 0;
      case 'currency':
        return typeof value === 'number' ? value.toFixed(2) : value;
      case 'boolean':
        return value ? 'Yes' : 'No';
      default:
        return String(value);
    }
  }
}
