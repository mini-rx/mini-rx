import { ChangeDetectionStrategy, Component, model } from '@angular/core';
import { debounce, form, FormField, FormRoot } from '@angular/forms/signals';

@Component({
    selector: 'app-product-filter',
    templateUrl: './product-filter.component.html',
    styleUrls: ['./product-filter.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [FormField, FormRoot],
})
export class ProductFilterComponent {
    readonly search = model.required<string>();

    readonly searchForm = form(this.search, (path) => debounce(path, 350));
}
