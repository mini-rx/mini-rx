import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { Product } from '../../models/product';
import { CurrencyPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
    selector: 'app-product-list',
    templateUrl: './product-list.component.html',
    styleUrls: ['./product-list.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [CurrencyPipe, FormsModule],
})
export class ProductListComponent {
    readonly products = input<Product[]>([]);

    readonly selectedProduct = input<Product>();

    readonly displayCode = input(false);

    readonly showCartBtn = input(false);

    readonly productSelect = output<Product>();

    readonly displayCodeChange = output<boolean>();

    readonly addToCart = output<Product>();
}
