import { fromEvent, merge, Observable, map } from 'rxjs';

const keyDowns$ = fromEvent<KeyboardEvent>(document, 'keydown');
const keyUps$ = fromEvent<KeyboardEvent>(document, 'keyup');
export const altKeyPressed$: Observable<boolean> = merge(keyDowns$, keyUps$).pipe(
    map((e) => e.altKey)
);
