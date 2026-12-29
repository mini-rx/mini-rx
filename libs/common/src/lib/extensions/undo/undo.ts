import { miniRxNameSpace } from '../../constants';
import { Action } from '../../models';

export const UNDO_ACTION = miniRxNameSpace + '/undo';

export interface UndoAction extends Action {
    payload: Action; // The action to undo
}

export function undo(action: Action): UndoAction {
    return {
        type: UNDO_ACTION,
        payload: action,
    };
}

// Type predicate
export function isUndoAction(action: Action): action is UndoAction {
    return action.type === UNDO_ACTION;
}
