import { Subscription } from 'rxjs';
import { miniRxError } from './mini-rx-error';

export function createSubSink() {
    let subs: Subscription | undefined = new Subscription();

    return {
        set sink(sub: Subscription) {
            if (!subs) {
                sub.unsubscribe(); // Do not leave the rejected subscription open
                miniRxError('Store has already been destroyed.');
            }
            subs?.add(sub);
        },
        unsubscribe: () => {
            subs?.unsubscribe();
            subs = undefined;
        },
    };
}
