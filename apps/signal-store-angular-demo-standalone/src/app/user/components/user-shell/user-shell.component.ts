import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { UserFacade } from '../../state/user-facade.service';
import { UserFormComponent } from '../user-form/user-form.component';

@Component({
    selector: 'app-user-shell',
    templateUrl: './user-shell.component.html',
    styleUrls: ['./user-shell.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [UserFormComponent],
})
export class UserShellComponent {
    userFacade = inject(UserFacade);
}
