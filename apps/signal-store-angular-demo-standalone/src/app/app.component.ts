import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { ProductsFacade } from './products/state/products-facade.service';
import { UserFacade } from './user/state/user-facade.service';

@Component({
    imports: [RouterLink, RouterLinkActive, RouterOutlet],
    selector: 'app-root',
    templateUrl: './app.component.html',
    styleUrl: './app.component.scss',
})
export class AppComponent {
    productsFacade = inject(ProductsFacade);
    userFacade = inject(UserFacade);
}
