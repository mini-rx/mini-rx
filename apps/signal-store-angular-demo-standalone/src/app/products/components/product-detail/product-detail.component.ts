import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { Product } from '../../models/product';
import { FormsModule, NgForm } from '@angular/forms';
import { Permissions } from '../../../user/state/user-facade.service';

@Component({
    selector: 'app-product-detail',
    templateUrl: './product-detail.component.html',
    styleUrls: ['./product-detail.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [FormsModule],
})
export class ProductDetailComponent {
    readonly product = input.required<Product>();

    readonly detailTitle = input.required<string>();

    readonly permissions = input.required<Permissions>();

    readonly create = output<Product>();

    readonly update = output<Product>();

    readonly delete = output<Product>();

    readonly closed = output<void>();

    submit(form: NgForm) {
        const newProduct: Product = {
            ...this.product(),
            ...form.value,
        };

        if (newProduct.id) {
            this.update.emit(newProduct);
        } else {
            this.create.emit(newProduct);
        }
    }
}
