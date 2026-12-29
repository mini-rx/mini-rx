import { Component, model } from '@angular/core';
import { debounce, form, FormField, FormRoot } from '@angular/forms/signals';

@Component({
    selector: 'app-product-filter',
    templateUrl: './product-filter.component.html',
    imports: [FormField, FormRoot],
})
export class ProductFilterComponent {
    readonly search = model.required<string>();

    readonly searchForm = form(this.search, (path) => debounce(path, 350));
}
