/*
 * Content of the microservices pages : the page of the microservices (/architectures/microservices)
 * and one page per pattern (/architectures/microservices/<slug>). Every pattern runs on one installation of API Maker,
 * where each service is an admin account of its own. The live diagram of each pattern is its scene (scenes/), drawn
 * by the engine of the architectures.
 */

import type { ArchBenefit, ArchFaq } from '../architectures/architecture.types';
import type { Tone } from '../architectures/diagram/diagram.types';
import type { VideoEntry } from '../videos/videos.types';

export type MsKind = 'foundation' | 'talk' | 'reliable' | 'migrate';

// One service of the pattern : an admin account of the installation
export interface MsService {
    name: string;
    path: string;        // API path of its admin account : /api/custom-api/<path>/…
    icon: string;        // Font Awesome class
    tone: Tone;          // its color in the diagram
    language: string;
    database: string;
    role: string;        // what it does, in one sentence
    offers: string[];    // what it gives the apps and the other services
}

// How a service reaches another one, or how an app reaches the services
export type MsTalkKind = 'call' | 'event' | 'push' | 'token' | 'route' | 'deploy';

export interface MsTalk {
    from: string;
    to: string;
    kind: MsTalkKind;
    what: string;        // the API, event or route, shown in code
    text: string;
}

// What a pattern gives, beyond a service per admin account
export interface MsTraits {
    calls: boolean;      // services call each other's APIs
    events: boolean;     // work goes on after the answer
    live: boolean;       // apps hear about changes as they happen
    signIn: boolean;     // one token for every service
    ownServers: boolean; // a service gets servers of its own
    legacy: boolean;     // runs beside a system you already have
}

export interface MsGlance {
    icon: string;
    label: string;
    value: string;
}

export interface MsInfo {
    slug: string;
    kind: MsKind;
    name: string;
    tagline: string;     // one line, under the name
    summary: string;     // a few lines : cards of the list, start of the page
    icon: string;
    services: MsService[];
    talks: MsTalk[];
    glance: MsGlance[];
    bestFor: string[];
    metaTitle: string;
    metaDescription: string;
    traits: MsTraits;
    benefits: ArchBenefit[];
    videos?: VideoEntry[];   // from src/app/videos/data/videos, one import each : the first one plays on the page
    faqs: ArchFaq[];
}

export const MS_KINDS: Record<MsKind, { name: string; text: string; icon: string }> = {
    foundation: { name: 'Foundations', text: 'Split the backend into services. Each one is an admin account of one installation.', icon: 'fa-cubes' },
    talk: { name: 'Services that talk', text: 'Calls, events and live updates between the services and the apps.', icon: 'fa-tower-broadcast' },
    reliable: { name: 'Safe and scalable', text: 'Work that spans services, and busy services on servers of their own.', icon: 'fa-shield-halved' },
    migrate: { name: 'From a monolith', text: 'Move a system you already run to services, one route at a time.', icon: 'fa-route' },
};

// How each kind of talk is shown : its icon and its name
export const MS_TALK_KINDS: Record<MsTalkKind, { icon: string; name: string }> = {
    call: { icon: 'fa-right-left', name: 'API call' },
    event: { icon: 'fa-bolt', name: 'Event' },
    push: { icon: 'fa-tower-broadcast', name: 'Live push' },
    token: { icon: 'fa-key', name: 'Token' },
    route: { icon: 'fa-route', name: 'Route' },
    deploy: { icon: 'fa-code-branch', name: 'Deploy' },
};
