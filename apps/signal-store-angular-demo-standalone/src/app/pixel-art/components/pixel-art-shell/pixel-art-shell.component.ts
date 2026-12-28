import { Component } from '@angular/core';
import { PixelArtComponent } from '../pixel-art/pixel-art.component';

@Component({
    templateUrl: './pixel-art-shell.component.html',
    imports: [PixelArtComponent],
})
export class PixelArtShellComponent {
    numSequence(n: number): Array<number> {
        return Array(n);
    }
}
