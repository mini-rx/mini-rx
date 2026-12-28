import { ChangeDetectionStrategy, Component, input, linkedSignal, output } from '@angular/core';
import { Product } from '../../models/product';
import { disabled, form, FormField, FormRoot, required } from '@angular/forms/signals';
import { Permissions } from '../../../user/state/user-facade.service';

interface ProductFormModel {
    productName: string;
    productCode: string;
    starRating: number | null;
    price: number | null;
    description: string;
}

@Component({
    selector: 'app-product-detail',
    templateUrl: './product-detail.component.html',
    styleUrl: './product-detail.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [FormField, FormRoot],
})
export class ProductDetailComponent {
    readonly product = input.required<Product>();

    readonly detailTitle = input.required<string>();

    readonly permissions = input.required<Permissions>();

    readonly create = output<Product>();

    readonly update = output<Product>();

    readonly delete = output<Product>();

    readonly closed = output<void>();

    private readonly formModel = linkedSignal<ProductFormModel>(() => {
        const { productName, productCode, starRating, price, description } = this.product();
        // Signal Forms represent empty number inputs with `null` (not `undefined`)
        return { productName, productCode, starRating, price: price ?? null, description };
    });

    readonly productForm = form(
        this.formModel,
        (path) => {
            disabled(path, { when: () => !this.permissions().canUpdateProducts });
            required(path.productName);
            required(path.productCode);
            required(path.price);
        },
        { submission: { action: async () => this.save() } }
    );

    private save() {
        const formValue = this.formModel();
        const newProduct: Product = {
            ...this.product(),
            ...formValue,
            starRating: formValue.starRating ?? 0,
            price: formValue.price ?? undefined,
        };

        if (newProduct.id) {
            this.update.emit(newProduct);
        } else {
            this.create.emit(newProduct);
        }
    }
}
