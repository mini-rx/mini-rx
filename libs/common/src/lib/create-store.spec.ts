import { Action } from './models';
import { createStore } from './create-store';
import { UndoExtension } from './extensions/undo/undo-extension';
import { undo } from './extensions/undo/undo';

interface CounterState {
    counter: number;
}

const counterInitialState: CounterState = {
    counter: 1,
};

function counterReducer(state: CounterState = counterInitialState, action: Action) {
    switch (action.type) {
        case 'inc':
            return {
                ...state,
                counter: state.counter + 1,
            };
        default:
            return state;
    }
}

describe('createStore', () => {
    let store: ReturnType<typeof createStore>;

    function createState<T extends object>(initialState: T) {
        let state: T = initialState;

        return {
            set: (v: T) => (state = v),
            get: (): T => state,
            select: (): T => state,
        };
    }

    it('should create a store', () => {
        store = createStore(createState({}));

        expect(store.appState.get()).toEqual({});
    });

    it('should add reducers with configureStore', () => {
        store.configureStore({
            reducers: {
                counter: counterReducer,
            },
        });

        store.dispatch({ type: 'inc' });

        expect(store.appState.get()).toEqual({
            counter: {
                counter: 2,
            },
        });
    });

    it('should add a reducer with addFeature', () => {
        store.addFeature('counter2', counterReducer);
        expect(store.appState.get()).toEqual({
            counter: {
                counter: 2,
            },
            counter2: {
                counter: 1,
            },
        });
    });

    it('should remove a reducer with removeFeature', () => {
        store.removeFeature('counter2');
        expect(store.appState.get()).toEqual({
            counter: {
                counter: 2,
            },
        });
    });

    it('should add an extension', () => {
        store.addExtension(new UndoExtension());
        expect(store.hasUndoExtension).toBe(true);
    });

    it('should keep the configured `initialState` after undo', () => {
        const storeWithUndo = createStore(createState({}));
        storeWithUndo.configureStore({
            reducers: { counter: counterReducer },
            initialState: { counter: { counter: 10 } },
            extensions: [new UndoExtension()],
        });

        storeWithUndo.dispatch({ type: 'inc' });
        const incAction = storeWithUndo.dispatch({ type: 'inc' });
        expect(storeWithUndo.appState.get()).toEqual({ counter: { counter: 12 } });

        storeWithUndo.dispatch(undo(incAction));
        expect(storeWithUndo.appState.get()).toEqual({ counter: { counter: 11 } });
    });

    describe('undo with features which are added or removed later', () => {
        let storeWithUndo: ReturnType<typeof createStore>;

        beforeEach(() => {
            storeWithUndo = createStore(createState({}));
            storeWithUndo.configureStore({
                reducers: { counter: counterReducer },
                extensions: [new UndoExtension()],
            });
        });

        it('should not apply previous actions to a feature which was added later', () => {
            storeWithUndo.dispatch({ type: 'inc' });
            storeWithUndo.dispatch({ type: 'inc' });

            storeWithUndo.addFeature('lateCounter', counterReducer);
            expect(storeWithUndo.appState.get()).toEqual({
                counter: { counter: 3 },
                lateCounter: { counter: 1 },
            });

            storeWithUndo.dispatch({ type: 'inc' });
            const incAction = storeWithUndo.dispatch({ type: 'inc' });
            storeWithUndo.dispatch(undo(incAction));
            expect(storeWithUndo.appState.get()).toEqual({
                counter: { counter: 4 },
                lateCounter: { counter: 2 },
            });
        });

        it('should start with the initial state if a feature was removed and added again', () => {
            storeWithUndo.addFeature('lateCounter', counterReducer);
            storeWithUndo.dispatch({ type: 'inc' });
            storeWithUndo.removeFeature('lateCounter');
            storeWithUndo.addFeature('lateCounter', counterReducer);

            const incAction = storeWithUndo.dispatch({ type: 'inc' });
            storeWithUndo.dispatch(undo(incAction));
            expect(storeWithUndo.appState.get()).toEqual({
                counter: { counter: 2 },
                lateCounter: { counter: 1 },
            });
        });

        it('should not restore a removed feature', () => {
            storeWithUndo.addFeature('lateCounter', counterReducer);
            const incAction = storeWithUndo.dispatch({ type: 'inc' });
            storeWithUndo.removeFeature('lateCounter');

            storeWithUndo.dispatch(undo(incAction));
            expect(storeWithUndo.appState.get()).toEqual({ counter: { counter: 1 } });
        });

        it('should not apply previous actions to a late feature if the buffer-size is exceeded', () => {
            const storeWithSmallBuffer = createStore(createState({}));
            storeWithSmallBuffer.configureStore({
                reducers: { counter: counterReducer },
                extensions: [new UndoExtension({ bufferSize: 2 })],
            });

            storeWithSmallBuffer.dispatch({ type: 'inc' });
            storeWithSmallBuffer.dispatch({ type: 'inc' });
            storeWithSmallBuffer.addFeature('lateCounter', counterReducer);
            storeWithSmallBuffer.dispatch({ type: 'inc' });
            const incAction = storeWithSmallBuffer.dispatch({ type: 'inc' });

            storeWithSmallBuffer.dispatch(undo(incAction));
            expect(storeWithSmallBuffer.appState.get()).toEqual({
                counter: { counter: 4 },
                lateCounter: { counter: 2 },
            });
        });
    });
});
