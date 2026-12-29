import { Component, inject } from '@angular/core';
import { ProductsFacade } from '../../../products/state/products-facade.service';
import { CurrencyPipe } from '@angular/common';

@Component({
    templateUrl: './cart-shell.component.html',
    styleUrl: './cart-shell.component.scss',
    imports: [CurrencyPipe],
})
export class CartShellComponent {
    productsFacade = inject(ProductsFacade);
}
