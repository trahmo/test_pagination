import { inject } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ListService, TrackByService, AbpWindowService, EnvironmentService } from '@abp/ng.core';
import { ConfirmationService } from '@abp/ng.theme.shared';
import { of } from 'rxjs';
import { finalize, tap, map, catchError } from 'rxjs/operators';

import type { EmplyeeWithNavigationPropertiesDto } from '../../../proxy/emplyees/models';
import { EmplyeeService } from '../../../proxy/emplyees/emplyee.service';

export abstract class AbstractEmplyeeDetailViewService {
  protected readonly fb = inject(FormBuilder);
  protected readonly track = inject(TrackByService);
  protected readonly abpWindowService = inject(AbpWindowService);
  protected readonly environmentService = inject(EnvironmentService);
  public readonly confirmation = inject(ConfirmationService);

  public readonly proxyService = inject(EmplyeeService);
  public readonly list = inject(ListService);

  public readonly getDepartmentLookup = this.proxyService.getDepartmentLookup;

  isBusy = false;
  isVisible = false;
  selected = {} as any;
  form: FormGroup | undefined;

  protected createRequest() {
    const formValues = {
      ...this.form.value,
    };

    if (this.selected) {
      return this.proxyService.update(this.selected.emplyee.id, {
        ...formValues,
        concurrencyStamp: this.selected.emplyee.concurrencyStamp,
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
    const {
      nameEn,
      nameAr,
      myBool,
      myDareTime,
      myDateOnly,
      myDecimal,
      myFile1Id,
      myTimeOnly,
      departmentId,
    } = this.selected?.emplyee || {};

    this.form = this.fb.group({
      nameEn: [
        nameEn ?? null,
        [Validators.required, Validators.minLength(1), Validators.maxLength(350)],
      ],
      nameAr: [
        nameAr ?? null,
        [Validators.required, Validators.minLength(1), Validators.maxLength(350)],
      ],
      myBool: [myBool ?? true, []],
      // myDareTime: [myDareTime ?? null, [Validators.required]],
      myDateOnly: [myDateOnly ?? null, [Validators.required]],
      myDecimal: [myDecimal ?? null, [Validators.required]],
      myFile1Id: [myFile1Id ?? null, [Validators.required]],
      myTimeOnly: [myTimeOnly ?? null, [Validators.required]],
      departmentId: [departmentId ?? null, [Validators.required]],
    });
  }

  showForm() {
    this.buildForm();
    this.isVisible = true;
  }

  create() {
    this.selected = undefined;
    this.showForm();
  }

  update(record: EmplyeeWithNavigationPropertiesDto) {
    this.selected = record;
    this.showForm();
  }

  hideForm() {
    this.isVisible = false;
  }

  submitForm() {
    if (this.form.invalid) return;

    this.isBusy = true;

    const request = this.createRequest().pipe(
      finalize(() => (this.isBusy = false)),
      tap(() => this.hideForm()),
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

    const fileId = this.selected.emplyee[propName];

    this.proxyService
      .getDownloadToken()
      .pipe(map(result => result.token))
      .subscribe(token => {
        this.abpWindowService
          .open(
            `${this.environmentService.getApiUrl(
              'default',
            )}/api/app/emplyees/file?downloadToken=${token}&fileId=${fileId}`,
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
