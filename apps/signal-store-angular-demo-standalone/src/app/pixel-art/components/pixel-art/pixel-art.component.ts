import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ArtStore } from '../../state/art-store.service';

@Component({
    selector: 'app-pixel-art',
    templateUrl: './pixel-art.component.html',
    styleUrl: './pixel-art.component.scss',
    host: {
        '(mouseover)': 'artStore.reset()',
    },
    changeDetection: ChangeDetectionStrategy.OnPush,
    providers: [ArtStore],
})
export class PixelArtComponent {
    artStore = inject(ArtStore);
}
