import { UpperCasePipe } from "@angular/common";
import {
  Component,
  EventEmitter,
  Input,
  Output,
  ViewEncapsulation,
} from "@angular/core";
import { KENDO_INPUTS } from "@progress/kendo-angular-inputs";

@Component({
  selector: "app-configurator",
  standalone: true,
  imports: [KENDO_INPUTS, UpperCasePipe],
  template: `
    <div class="configurator">
      @for (option of options; track option) {
      <label>{{ option.type | uppercase }}</label>
      <select
        [style.width.px]="150"
        [value]="option.default"
        (change)="onItemClick($event.target.value, option.type)"
      >
        @for (item of option.data; track item) {
        <option [value]="item">{{ item }}</option>
        }
      </select>
      }
    </div>
  `,
  encapsulation: ViewEncapsulation.None,
  styles: [
    `
      .configurator {
        display: flex;
        justify-content: space-around;
        background-color: rgba(0, 0, 0, 0.03);
        border: 1px solid rgba(0, 0, 0, 0.08);
        margin: 0 0 20px;
        padding: 20px;
      }

      .configurator label {
        text-align: center;
        display: inline-grid;
        color: #a1a1a1;
        margin-bottom: 5px;
      }
    `,
  ],
})
export class ConfiguratorComponent {
  @Input() options: { type: string; data: string[]; default: string }[];
  @Output() optionChange: EventEmitter<{
    optionType: string;
    optionValue: string;
  }> = new EventEmitter();

  public onItemClick(value: string, type: string): void {
    this.optionChange.emit({ optionType: type, optionValue: value });
  }
}
