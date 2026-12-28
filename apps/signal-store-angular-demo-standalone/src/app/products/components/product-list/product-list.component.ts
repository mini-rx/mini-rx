import { ChangeDetectionStrategy, Component, input, model, output } from '@angular/core';
import { Product } from '../../models/product';
import { CurrencyPipe } from '@angular/common';
import { form, FormField } from '@angular/forms/signals';

@Component({
    selector: 'app-product-list',
    templateUrl: './product-list.component.html',
    styleUrls: ['./product-list.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [CurrencyPipe, FormField],
})
export class ProductListComponent {
    readonly products = input<Product[]>([]);

    readonly selectedProduct = input<Product>();

    readonly displayCode = model(false);

    readonly displayCodeForm = form(this.displayCode);

    readonly showCartBtn = input(false);

    readonly productSelect = output<Product>();

    readonly addToCart = output<Product>();
}
