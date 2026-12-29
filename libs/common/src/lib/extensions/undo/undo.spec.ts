import { isUndoAction, undo } from './undo';
import { Action } from '../../models';

describe('undo', () => {
    it('should create an undo action', () => {
        const actionToUndo: Action = { type: 'someAction' };

        expect(undo(actionToUndo)).toEqual({ type: '@mini-rx/undo', payload: actionToUndo });
    });
});

describe('isUndoAction', () => {
    it('should detect undo actions', () => {
        expect(isUndoAction(undo({ type: 'someAction' }))).toBe(true);
        expect(isUndoAction({ type: 'someAction', payload: { type: 'someAction' } })).toBe(false);
    });
});
