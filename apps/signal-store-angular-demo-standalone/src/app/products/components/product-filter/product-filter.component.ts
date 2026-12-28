import { ChangeDetectionStrategy, Component, effect, input, output } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { debounceTime } from 'rxjs/operators';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
    selector: 'app-product-filter',
    templateUrl: './product-filter.component.html',
    styleUrls: ['./product-filter.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [ReactiveFormsModule],
})
export class ProductFilterComponent {
    readonly search = input.required<string>();
    readonly searchChanged = output<string>();

    readonly formGroup = new FormGroup({
        search: new FormControl('', { nonNullable: true }),
    });

    constructor() {
        const { search } = this.formGroup.controls;
        effect(() => search.setValue(this.search(), { emitEvent: false }));

        search.valueChanges.pipe(debounceTime(350), takeUntilDestroyed()).subscribe((value) => {
            this.searchChanged.emit(value);
        });
    }
}
