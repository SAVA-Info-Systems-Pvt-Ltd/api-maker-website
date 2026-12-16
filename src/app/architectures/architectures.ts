import { ArchInfo } from './architecture.types';
import { CLUSTERED_DATA_INFO } from './content/clustered-data.content';
import { DEDICATED_DATA_TIER_INFO } from './content/dedicated-data-tier.content';
import { ENVIRONMENTS_INFO } from './content/environments.content';
import { GEO_ROUTING_INFO } from './content/geo-routing.content';
import { GLOBAL_ENTERPRISE_INFO } from './content/global-enterprise.content';
import { HIGH_AVAILABILITY_INFO } from './content/high-availability.content';
import { LOAD_BALANCED_INFO } from './content/load-balanced.content';
import { MULTI_CLOUD_INFO } from './content/multi-cloud.content';
import { MULTI_PROJECT_INFO } from './content/multi-project.content';
import { MULTI_TENANT_INFO } from './content/multi-tenant.content';
import { REALTIME_WEBSOCKETS_INFO } from './content/realtime-websockets.content';
import { SEPARATE_DATABASE_INFO } from './content/separate-database.content';
import { SINGLE_SERVER_INFO } from './content/single-server.content';
import { SceneDef } from './diagram/diagram.types';
import { ENTERPRISE_ARCHITECTURES } from '../shared/editions';
import { CLUSTERED_DATA } from './scenes/clustered-data.scene';
import { DEDICATED_DATA_TIER } from './scenes/dedicated-data-tier.scene';
import { ENVIRONMENTS } from './scenes/environments.scene';
import { GEO_ROUTING } from './scenes/geo-routing.scene';
import { GLOBAL_ENTERPRISE } from './scenes/global-enterprise.scene';
import { HIGH_AVAILABILITY } from './scenes/high-availability.scene';
import { LOAD_BALANCED } from './scenes/load-balanced.scene';
import { MULTI_CLOUD } from './scenes/multi-cloud.scene';
import { MULTI_PROJECT } from './scenes/multi-project.scene';
import { MULTI_TENANT } from './scenes/multi-tenant.scene';
import { REALTIME_WEBSOCKETS } from './scenes/realtime-websockets.scene';
import { SEPARATE_DATABASE } from './scenes/separate-database.scene';
import { SINGLE_SERVER } from './scenes/single-server.scene';

/*
 * Every architecture, from the simplest to the most complex and dynamic : its content and its live diagram.
 * The order is the order of the list, of the numbers and of the previous / next links.
 *
 * Two lists : the architectures of the open source API Maker, the list of /architectures, and the ones built on the
 * multi-tenant instances of API Maker Enterprise, which start from /enterprise (src/app/shared/editions.ts).
 */

export interface Architecture {
    info: ArchInfo;
    scene: SceneDef;
}

const ALL: Architecture[] = [
    { info: SINGLE_SERVER_INFO, scene: SINGLE_SERVER },
    { info: SEPARATE_DATABASE_INFO, scene: SEPARATE_DATABASE },
    { info: DEDICATED_DATA_TIER_INFO, scene: DEDICATED_DATA_TIER },
    { info: ENVIRONMENTS_INFO, scene: ENVIRONMENTS },
    { info: LOAD_BALANCED_INFO, scene: LOAD_BALANCED },
    { info: REALTIME_WEBSOCKETS_INFO, scene: REALTIME_WEBSOCKETS },
    { info: MULTI_PROJECT_INFO, scene: MULTI_PROJECT },
    { info: MULTI_TENANT_INFO, scene: MULTI_TENANT },
    { info: CLUSTERED_DATA_INFO, scene: CLUSTERED_DATA },
    { info: HIGH_AVAILABILITY_INFO, scene: HIGH_AVAILABILITY },
    { info: MULTI_CLOUD_INFO, scene: MULTI_CLOUD },
    { info: GEO_ROUTING_INFO, scene: GEO_ROUTING },
    { info: GLOBAL_ENTERPRISE_INFO, scene: GLOBAL_ENTERPRISE },
];

const ofEnterprise = (arch: Architecture) => ENTERPRISE_ARCHITECTURES.has(arch.info.slug);

export const ARCHITECTURES: Architecture[] = ALL.filter(arch => !ofEnterprise(arch));
export const ARCHITECTURES_OF_ENTERPRISE: Architecture[] = ALL.filter(ofEnterprise);

export function findArchitecture(slug: string): Architecture | undefined {
    return ALL.find(arch => arch.info.slug === slug);
}
