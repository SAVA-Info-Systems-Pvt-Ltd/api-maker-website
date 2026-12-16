import { GroupDef, IconKey, LogoKey, NodeDef, Tone } from '../../architectures/diagram/diagram.types';

/*
 * Small helpers shared by the scenes of the microservices. A service is an admin account of the installation : a
 * frame with its name and its API path, around its code and its database.
 */

// Width of the code and of the database of a service : the frame around them keeps room for its title
export const SVC_W = 180;

// Shift of the end of a wire into the code of a service : it enters right of the title of the frame, and of the version
export const INTO_SVC: [number, number] = [0, 80];

// The admin account of a service : its name, its API path and its color
export function account(id: string, label: string, path: string, icon: IconKey, tone: Tone, members: string[], more: Partial<GroupDef> = {}): GroupDef {
    return { id, kind: 'region', label, sub: `/${path}`, icon, tone, members, ...more };
}

// The code of a service : its custom APIs, hooks, events and schedulers, in the language it chose
export function code(id: string, label: string, language: string, icon: IconKey, tone: Tone, more: Partial<NodeDef> = {}): NodeDef {
    return { id, kind: 'tile', label, sub: language, icon, tone, ...more };
}

// The database of a service : only its own secret holds the connection string
export function data(id: string, label: string, sub: string, logo: LogoKey, more: Partial<NodeDef> = {}): NodeDef {
    return { id, kind: 'store', label, sub, logo, ...more };
}

// API Maker, run by systemd : one process which answers every admin account
export function engine(id: string, threads: number, sub: string, more: Partial<NodeDef> = {}): NodeDef {
    return { id, kind: 'am', label: 'API Maker', threads, role: 'v4.1', sub, ...more };
}
