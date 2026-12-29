import { createRxEffect } from '@mini-rx/common';
import { of } from 'rxjs';
import { fromObjectsWithEffectsToEffects } from '../effects-mapper';

describe('fromObjectsWithEffectsToEffects', () => {
    it('should find effects also if other class fields are empty', () => {
        class Effects {
            undefinedField = undefined;
            nullField = null;
            otherField = 'other';
            effect$ = createRxEffect(of({ type: 'someAction' }));
        }

        const effects = new Effects();

        expect(fromObjectsWithEffectsToEffects([effects])).toEqual([effects.effect$]);
    });
});
