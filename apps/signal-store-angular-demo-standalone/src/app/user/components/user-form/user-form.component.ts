import { ChangeDetectionStrategy, Component, model } from '@angular/core';
import { form, FormField } from '@angular/forms/signals';
import { Permissions, User } from '../../state/user-facade.service';

@Component({
    selector: 'app-user-form',
    templateUrl: './user-form.component.html',
    styleUrls: ['./user-form.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [FormField],
})
export class UserFormComponent {
    readonly user = model.required<User>();
    readonly permissions = model.required<Permissions>();

    readonly userForm = form(this.user);
    readonly permissionsForm = form(this.permissions);
}
