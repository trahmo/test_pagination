import { inject } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ListService, TrackByService, AbpWindowService, EnvironmentService } from '@abp/ng.core';
import { ConfirmationService } from '@abp/ng.theme.shared';
import { NotificationService } from '@progress/kendo-angular-notification';
import { of } from 'rxjs';
import { finalize, tap, map, catchError } from 'rxjs/operators';

import type { FinanceWithNavigationPropertiesDto } from '../../../proxy/finances/models';
import { FinanceService } from '../../../proxy/finances/finance.service';

export abstract class AbstractFinanceDetailViewService {
  protected readonly fb = inject(FormBuilder);
  protected readonly track = inject(TrackByService);
  protected readonly abpWindowService = inject(AbpWindowService);
  protected readonly environmentService = inject(EnvironmentService);
  public readonly confirmation = inject(ConfirmationService);
  protected readonly notificationService = inject(NotificationService);

  public readonly proxyService = inject(FinanceService);
  public readonly list = inject(ListService);

  public readonly getDepartmentLookup = this.proxyService.getDepartmentLookup;

  isBusy = false;
  isVisible = false;
  selected = {} as any;
  form: FormGroup | undefined;
  onFormReady?: () => void;

  protected createRequest() {
    const formValues = {
      ...this.form.value,
    };

    // Convert myDate to DateOnly format (yyyy-MM-dd) for backend
    if (formValues.myDate) {
      const date = new Date(formValues.myDate);
      // Format as DateOnly (yyyy-MM-dd) - backend expects this format
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      formValues.myDate = `${year}-${month}-${day}`;
    }

    // Convert mytime to TimeOnly format (HH:mm:ss) for backend
    if (formValues.mytime) {
      const time = new Date(formValues.mytime);
      // Format as TimeOnly (HH:mm:ss) - backend expects this format
      const hours = String(time.getHours()).padStart(2, '0');
      const minutes = String(time.getMinutes()).padStart(2, '0');
      const seconds = String(time.getSeconds()).padStart(2, '0');
      formValues.mytime = `${hours}:${minutes}:${seconds}`;
    }

    // Convert departmentId to integer or null for backend
    if (formValues.departmentId !== null && formValues.departmentId !== undefined && formValues.departmentId !== '') {
      formValues.departmentId = parseInt(formValues.departmentId, 10);
    } else {
      formValues.departmentId = null;
    }

    if (this.selected) {
      return this.proxyService.update(this.selected.finance.id, {
        ...formValues,
        concurrencyStamp: this.selected.finance.concurrencyStamp,
      });
    }

    return this.proxyService.create(formValues);
  }

  protected createFileRequest(file) {
    const formData = new FormData();
    formData.append('input', file);

    return this.proxyService.uploadFile(formData);
  }

  buildForm() {
    const { nameE, isActive, myDate, myDecimal, myFileId, mytime, departmentId } =
      this.selected?.finance || {};
    // Convert myDate to proper format for Kendo DatePicker
    let formattedDate = null;
    if (myDate) {
      // Handle different date formats from backend
      const date = new Date(myDate);
      if (!isNaN(date.getTime())) {
        formattedDate = date;
      }
    }

    // Convert mytime to proper format for Kendo TimePicker
    let formattedTime = null;
    if (mytime) {
      // Handle different time formats from backend
      let time;
      
      // If mytime is already a Date object
      if (mytime instanceof Date) {
        time = mytime;
      }
      // If mytime is a time string (HH:mm:ss or HH:mm)
      else if (typeof mytime === 'string' && mytime.includes(':')) {
        // Create a date with today's date and the time
        const today = new Date();
        const [hours, minutes, seconds = '00'] = mytime.split(':');
        time = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 
                       parseInt(hours), parseInt(minutes), parseInt(seconds));
      }
      // If mytime is a full datetime string
      else {
        time = new Date(mytime);
      }
      if (time && !isNaN(time.getTime())) {
        formattedTime = time;
      }
    }

    // Ensure departmentId is properly typed
    let formattedDepartmentId = null;
    if (departmentId !== null && departmentId !== undefined && departmentId !== '') {
      formattedDepartmentId = typeof departmentId === 'string' ? parseInt(departmentId, 10) : departmentId;
    }

    this.form = this.fb.group({
      nameE: [nameE ?? null, [Validators.required, Validators.maxLength(350)]],
      isActive: [isActive ?? true, []],
      myDate: [formattedDate, [Validators.required]],
      myDecimal: [myDecimal ?? null, [Validators.required, Validators.min(1), Validators.max(20)]],
      myFileId: [myFileId ?? null, [Validators.required]],
      mytime: [formattedTime, [Validators.required]],
      departmentId: [formattedDepartmentId, []],
    });
  }

  showForm() {
    this.buildForm();
    this.isVisible = true;
    // Notify that form is ready for department loading
    this.onFormReady?.();
  }

  create() {
    this.selected = undefined;
    this.showForm();
  }

  update(record: FinanceWithNavigationPropertiesDto) {
    this.selected = record;
    this.showForm();
  }

  hideForm() {
    this.isVisible = false;
  }

  submitForm() {
    if (this.form.invalid) return;

    this.isBusy = true;

    const isUpdate = !!this.selected;
    const request = this.createRequest().pipe(
      finalize(() => (this.isBusy = false)),
      tap(() => {
        this.hideForm();
        // Show success notification
        if (isUpdate) {
          this.notificationService.show({
            content: 'Finance record updated successfully!',
            type: { style: 'success', icon: true },
            position: { horizontal: 'center', vertical: 'top' },
            animation: { type: 'slide', duration: 400 },
            hideAfter: 3000
          });
        } else {
          this.notificationService.show({
            content: 'Finance record created successfully!',
            type: { style: 'success', icon: true },
            position: { horizontal: 'center', vertical: 'top' },
            animation: { type: 'slide', duration: 400 },
            hideAfter: 3000
          });
        }
      }),
    );

    request.subscribe(this.list.get);
  }

  changeVisible($event: boolean) {
    this.isVisible = $event;
  }

  downloadFile(propName: string): void {
    if (!this.selected || !propName) {
      return;
    }

    const fileId = this.selected.finance[propName];

    this.proxyService
      .getDownloadToken()
      .pipe(map(result => result.token))
      .subscribe(token => {
        this.abpWindowService
          .open(
            `${this.environmentService.getApiUrl(
              'default',
            )}/api/app/finances/file?downloadToken=${token}&fileId=${fileId}`,
            '_blank',
          )
          .focus();
      });
  }

  onFileChange($event: any, propName: string, maxFileSize: number = 10) {
    if (!$event.target?.files?.length) {
      this.removeFile(propName);
      return;
    }

    const file = $event.target.files[0];

    if (file.size > maxFileSize * 1024 * 1024) {
      const input = $event.target as HTMLInputElement;
      this.removeFile(propName);
      input.value = null;
      this.confirmation.error('::UploadFailedMessage', '', {
        hideCancelBtn: true,
        yesText: 'AbpUi::Ok',
      });
      return;
    }

    this.createFileRequest(file)
      .pipe(
        catchError(() => {
          this.confirmation.error('::UploadFailedMessage', '', {
            hideCancelBtn: true,
            yesText: 'AbpUi::Ok',
          });
          return of(null);
        }),
      )
      .subscribe(response => {
        if (response) {
          this.form.patchValue({ [propName]: response.id });
        }
      });
  }

  removeFile(propName) {
    this.form.patchValue({ [propName]: null });
  }
}
