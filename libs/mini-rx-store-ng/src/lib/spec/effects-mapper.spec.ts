import { createEffect } from 'mini-rx-store';
import { of } from 'rxjs';
import { fromObjectsWithEffectsToEffects } from '../effects-mapper';

describe('fromObjectsWithEffectsToEffects', () => {
    it('should find effects also if other class fields are empty', () => {
        class Effects {
            undefinedField = undefined;
            nullField = null;
            otherField = 'other';
            effect$ = createEffect(of({ type: 'someAction' }));
        }

        const effects = new Effects();

        expect(fromObjectsWithEffectsToEffects([effects])).toEqual([effects.effect$]);
    });
});
