import { createUndoMetaReducer } from './undo-meta-reducer';
import { Action, Reducer } from '../../models';
import { undo } from './undo';

interface ActionWithPayload extends Action {
    payload?: any;
}

describe('createUndoMetaReducer', () => {
    const undoMetaReducer = createUndoMetaReducer(100);

    function createAppendAction(payload: string): ActionWithPayload {
        return { type: 'append', payload };
    }

    const appendReducer: Reducer<{ counter: string }> = (
        state = { counter: '1' },
        action: ActionWithPayload
    ) => {
        if (action.type === 'append') {
            return {
                ...state,
                counter: state.counter + action.payload,
            };
        }
        return state;
    };

    const reducer = undoMetaReducer(appendReducer);

    it('should undo action', () => {
        // Initial action is needed here to have at least one action in the `executedActions` Array (for calculating the `newState`)
        let state = reducer(undefined, { type: 'init' });

        const incrementAction = createAppendAction('2');
        state = reducer(state, incrementAction);
        expect(state).toEqual({ counter: '12' });

        state = reducer(state, undo(incrementAction));
        expect(state).toEqual({ counter: '1' });
    });

    it('should undo action in the middle', () => {
        // Initial action is needed here to have at least one action in the `executedActions` Array (for calculating the `newState`)
        let state = reducer(undefined, { type: 'init' });

        const append2Action = createAppendAction('2');
        state = reducer(state, append2Action);
        expect(state).toEqual({ counter: '12' });

        const append3Action = createAppendAction('3');
        state = reducer(state, append3Action);
        expect(state).toEqual({ counter: '123' });

        // Undo action in the middle
        state = reducer(state, undo(append2Action));
        expect(state).toEqual({ counter: '13' });

        const append4Action = createAppendAction('4');
        state = reducer(state, append4Action);
        expect(state).toEqual({ counter: '134' });
    });

    it('should buffer a limited amount of actions', () => {
        const undoMetaReducer = createUndoMetaReducer(3);
        const reducer = undoMetaReducer(appendReducer);

        let state = reducer(undefined, { type: 'init' });
        const append2Action = createAppendAction('2');
        state = reducer(state, append2Action);
        state = reducer(state, createAppendAction('3'));
        state = reducer(state, createAppendAction('4'));
        state = reducer(state, createAppendAction('5'));

        // append2Action is not in the `executedActions` Array anymore, because of the small buffer-size (3)
        // it is not possible anymore to undo append2Action:
        state = reducer(state, undo(append2Action));
        expect(state).toEqual({ counter: '12345' });
    });

    it('should use the state of the first action as starting point for undo', () => {
        const reducer = createUndoMetaReducer(100)(appendReducer);

        // The state exists already before the first action (e.g. `initialState` from the store config)
        let state = reducer({ counter: '9' }, { type: 'init' });

        state = reducer(state, createAppendAction('2'));
        const append3Action = createAppendAction('3');
        state = reducer(state, append3Action);
        expect(state).toEqual({ counter: '923' });

        state = reducer(state, undo(append3Action));
        expect(state).toEqual({ counter: '92' });
    });

    it('should respect the starting point also if the buffer-size is exceeded', () => {
        const reducer = createUndoMetaReducer(2)(appendReducer);

        let state = reducer({ counter: '9' }, { type: 'init' });
        state = reducer(state, createAppendAction('2'));
        state = reducer(state, createAppendAction('3'));
        const append4Action = createAppendAction('4');
        state = reducer(state, append4Action);
        expect(state).toEqual({ counter: '9234' });

        state = reducer(state, undo(append4Action));
        expect(state).toEqual({ counter: '923' });
    });

    it('should return the current state if the action can not be undone (anymore)', () => {
        const reducerSpy = jest.fn(appendReducer);
        const reducer = createUndoMetaReducer(1)(reducerSpy);

        const append2Action = createAppendAction('2');
        let state = reducer(undefined, append2Action);
        state = reducer(state, createAppendAction('3'));
        reducerSpy.mockClear();

        expect(reducer(state, undo(append2Action))).toBe(state); // Not in the buffer anymore
        expect(reducer(state, undo({ type: 'unknown' }))).toBe(state);
        expect(reducerSpy).not.toHaveBeenCalled();
    });

    describe('failing actions', () => {
        const reducerWithErrors: Reducer<{ counter: string }> = (
            state = { counter: '1' },
            action: ActionWithPayload
        ) => {
            if (action.type === 'fail') {
                throw new Error('Reducer error');
            }
            if (action.type === 'failWithout2' && !state.counter.includes('2')) {
                throw new Error('2 is missing');
            }
            return appendReducer(state, action);
        };

        it('should ignore a failed action when undoing another action', () => {
            const reducer = createUndoMetaReducer(100)(reducerWithErrors);
            let state = reducer(undefined, { type: 'init' });

            expect(() => reducer(state, { type: 'fail' })).toThrow('Reducer error');

            state = reducer(state, createAppendAction('2'));
            const append3Action = createAppendAction('3');
            state = reducer(state, append3Action);

            state = reducer(state, undo(append3Action));
            expect(state).toEqual({ counter: '12' });
        });

        it('should not lose state updates after a failed action if the buffer-size is exceeded', () => {
            const reducer = createUndoMetaReducer(2)(reducerWithErrors);
            let state = reducer(undefined, { type: 'init' });

            expect(() => reducer(state, { type: 'fail' })).toThrow('Reducer error');

            ['2', '3', '4', '5'].forEach((v) => {
                state = reducer(state, createAppendAction(v));
            });
            expect(state).toEqual({ counter: '12345' });
        });

        it('should keep the action if undo fails', () => {
            const reducer = createUndoMetaReducer(100)(reducerWithErrors);
            let state = reducer(undefined, { type: 'init' });

            const append2Action = createAppendAction('2');
            state = reducer(state, append2Action);
            state = reducer(state, { type: 'failWithout2' }); // Depends on append2Action
            const append3Action = createAppendAction('3');
            state = reducer(state, append3Action);

            expect(() => reducer(state, undo(append2Action))).toThrow('2 is missing');

            // The failed undo has no effect on the next undo
            state = reducer(state, undo(append3Action));
            expect(state).toEqual({ counter: '12' });
        });
    });
});
