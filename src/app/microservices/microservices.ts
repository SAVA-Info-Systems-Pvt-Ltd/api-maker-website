import { SceneDef } from '../architectures/diagram/diagram.types';
import { MsInfo } from './microservices.types';
import { SERVICE_PER_ACCOUNT_INFO } from './content/service-per-account.content';
import { SERVICE_PER_ACCOUNT } from './scenes/service-per-account.scene';

/*
 * Every microservices pattern : its content and its live diagram.
 * The order is the order of the list, of the numbers and of the previous / next links.
 */

export interface Microservice {
    info: MsInfo;
    scene: SceneDef;
}

export const MICROSERVICES: Microservice[] = [
    { info: SERVICE_PER_ACCOUNT_INFO, scene: SERVICE_PER_ACCOUNT },
];

export function findMicroservice(slug: string): Microservice | undefined {
    return MICROSERVICES.find(ms => ms.info.slug === slug);
}
