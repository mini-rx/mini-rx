import { Action, MetaReducer, Reducer } from '../../models';
import { isUndoAction } from './undo';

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
        return (state: any, action: Action) => {
            if (!hasInitialState) {
                // The state before the first action is the starting point for replaying actions
                // (e.g. the `initialState` from the store config)
                initialState = state;
                hasInitialState = true;
            }
            if (isUndoAction(action)) {
                const actionToUndo = action.payload;
                // if the action is an UndoAction,
                // then call all the actions again on their reducers,
                // except the one we want to rollback
                let newState: any = initialState;
                const remainingActions = executedActions.filter(
                    (eAct) => eAct.action !== actionToUndo
                );
                if (remainingActions.length === executedActions.length) {
                    // The action is unknown or not in the buffer anymore: there is nothing to undo
                    return state;
                }
                // update the state for every action until we get the
                // exact same state as before, but without the action we want to rollback
                remainingActions.forEach((executedAction) => {
                    newState = executedAction.reducer(newState, executedAction.action);
                });
                // Update the executed actions only if all actions could be replayed without errors
                executedActions = remainingActions;
                return newState;
            }

            const updatedState = rootReducer(state, action);
            // push every action that isn't an UndoAction
            // (after calling the rootReducer: an action which throws an error did not update the state and must not be replayed)
            executedActions.push({ action, reducer: rootReducer });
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
