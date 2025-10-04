import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { NgxValidateCoreModule } from '@ngx-validate/core';
import { LocalizationPipe, AutofocusDirective } from '@abp/ng.core';
import {DateAdapter,TimeAdapter,ModalComponent,ModalCloseDirective,ButtonComponent} from '@abp/ng.theme.shared';
import { LookupSelectComponent } from '@volo/abp.commercial.ng.ui';

import {NgbNavModule,NgbDatepickerModule,NgbTimepickerModule,NgbDateAdapter,NgbTimeAdapter} from '@ng-bootstrap/ng-bootstrap';
import { EmplyeeDetailViewService } from '../services/emplyee-detail.service';
import { KENDO_INPUTS } from '@progress/kendo-angular-inputs';
import { KENDO_BUTTONS } from '@progress/kendo-angular-buttons';
import {DateInputFillMode,DateInputRounded,DateInputSize,KENDO_DATEINPUTS} from "@progress/kendo-angular-dateinputs";


@Component({
  selector: 'app-emplyee-detail-modal',
  changeDetection: ChangeDetectionStrategy.Default,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    NgbDatepickerModule,
    NgbTimepickerModule,
    NgbNavModule,
    NgxValidateCoreModule,
    AutofocusDirective,
    ModalCloseDirective,
    LocalizationPipe,
    ModalComponent,
    ButtonComponent,
    LookupSelectComponent,
    KENDO_BUTTONS,
    KENDO_INPUTS,
    KENDO_DATEINPUTS,

    
  ],
  providers: [
    { provide: NgbDateAdapter, useClass: DateAdapter },
    { provide: NgbTimeAdapter, useClass: TimeAdapter },
  ],
  templateUrl: './emplyee-detail.component.html',
  styles: [],
})
export class EmplyeeDetailModalComponent {
  public readonly service = inject(EmplyeeDetailViewService);
}
