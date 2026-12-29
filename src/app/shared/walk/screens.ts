import { SCREENS } from './screens-data';
import type { Screen } from './walk.types';

const FOLDER = 'assets/images/screens';

/**
 * A picture of API Maker by its name in screens-data.ts. `marks` : the places to point at and what each one is, in the order
 * of their numbers. A name or a place which is not there stops the build : a page never points at nothing.
 */
export function screen(name: string, alt: string, marks: Record<string, string> = {}, caption?: string): Screen {
    const data = SCREENS[name];
    if (!data) throw new Error(`screens.ts : no picture ${name} in screens-data.ts`);
    const places = Object.entries(marks).map(([place, text]) => {
        const box = data.boxes?.[place];
        if (!box) throw new Error(`screens.ts : the picture ${name} has no place ${place}`);
        return { box, text };
    });
    return {
        src: `${FOLDER}/${name}`,
        w: data.w,
        h: data.h,
        alt,
        ...(places.length ? { marks: places } : {}),
        ...(data.seconds ? { seconds: data.seconds } : {}),
        ...(caption ? { caption } : {}),
    };
}
