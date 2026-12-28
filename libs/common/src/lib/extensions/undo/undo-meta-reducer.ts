import { Action, MetaReducer, Reducer } from '../../models';
import { UNDO_ACTION } from './undo';

interface ExecutedAction {
    action: Action;
    // The root reducer changes when features are added or removed.
    // Actions have to be replayed with the reducer from back then: e.g. a feature must not handle actions which were dispatched before the feature was added
    reducer: Reducer<any>;
}

export function createUndoMetaReducer(bufferSize: number): MetaReducer<any> {
    let executedActions: ExecutedAction[] = [];
    let initialState: any;
    let hasInitialState = false;

    return (rootReducer: Reducer<any>): Reducer<any> => {
        return (state: any, action: any) => {
            if (!hasInitialState) {
                // The state before the first action is the starting point for replaying actions
                // (e.g. the `initialState` from the store config)
                initialState = state;
                hasInitialState = true;
            }
            if (action.type === UNDO_ACTION) {
                // if the action is UNDO_ACTION,
                // then call all the actions again on their reducers,
                // except the one we want to rollback
                let newState: any = initialState;
                executedActions = executedActions.filter((eAct) => eAct.action !== action.payload);
                // update the state for every action until we get the
                // exact same state as before, but without the action we want to rollback
                executedActions.forEach((executedAction) => {
                    newState = executedAction.reducer(newState, executedAction.action);
                });
                return newState;
            } else {
                // push every action that isn't UNDO_ACTION
                executedActions.push({ action, reducer: rootReducer });
            }
            const updatedState = rootReducer(state, action);
            if (executedActions.length === bufferSize + 1) {
                const firstAction = executedActions[0];
                // calculate the state x (bufferSize) actions ago
                initialState = firstAction.reducer(initialState, firstAction.action);
                // keep the correct actions
                executedActions = executedActions.slice(1, bufferSize + 1);
            }
            return updatedState;
        };
    };
}
