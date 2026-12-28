import type { Zone } from './pricing.content';

/*
 * The cities a server of API Maker Cloud can be in, for the dialog of the pricing page. Read from the provider's own list on 25 December 2026 :
 * read it again before a change. Balanced and High Memory are in all of them, High Compute where `compute` is true.
 * A server costs the same in every city but two : zone 1 is Jakarta, zone 2 is São Paulo.
 * `id` : its data center, for the links to the Cloud. Where a city has two, the newer one, which has more to offer.
 * `s3` : the S3 storage can be there too. The others use the one of s3CityOf. Jakarta and São Paulo have their own, so the prices of a server and of its
 * S3 storage are always of the same zone. The data centers in Jakarta, São Paulo, Paris and Seattle do not count what is downloaded (tried with real
 * storage on 26 December 2026) : the Cloud says so where somebody adds it there.
 */
export type Area = 'North America' | 'South America' | 'Europe' | 'Asia Pacific';
export interface Region { id: string; name: string; country: string; area: Area; lat: number; lon: number; zone: Zone; compute: boolean; s3: boolean; left?: boolean }

// `left` : its name stands on the left of its pin, away from a neighbour
const city = (id: string, name: string, country: string, area: Area, lat: number, lon: number, has = 'compute s3', more: Partial<Region> = {}): Region => ({
    id, name, country, area, lat, lon, zone: 0, compute: has.includes('compute'), s3: has.includes('s3'), ...more,
});

export const REGIONS: Region[] = [
    city('us-iad-2', 'Washington', 'United States', 'North America', 38.9, -77.0),
    city('us-east', 'Newark', 'United States', 'North America', 40.7, -74.2, ''),
    city('us-mia', 'Miami', 'United States', 'North America', 25.8, -80.2, 'compute'),
    city('us-southeast', 'Atlanta', 'United States', 'North America', 33.7, -84.4, '', { left: true }),
    city('us-ord', 'Chicago', 'United States', 'North America', 41.9, -87.6, 'compute s3', { left: true }),
    city('us-central', 'Dallas', 'United States', 'North America', 32.8, -96.8, '', { left: true }),
    city('us-lax', 'Los Angeles', 'United States', 'North America', 34.1, -118.2),
    city('us-west', 'Fremont', 'United States', 'North America', 37.5, -122.0, ''),
    city('us-sea', 'Seattle', 'United States', 'North America', 47.6, -122.3),
    city('ca-central', 'Toronto', 'Canada', 'North America', 43.7, -79.4, ''),
    city('br-gru', 'São Paulo', 'Brazil', 'South America', -23.6, -46.6, 'compute s3', { zone: 2 }),
    city('gb-lon', 'London', 'United Kingdom', 'Europe', 51.5, -0.1, 'compute s3', { left: true }),
    city('fr-par', 'Paris', 'France', 'Europe', 48.9, 2.4, 'compute s3', { left: true }),
    city('nl-ams', 'Amsterdam', 'Netherlands', 'Europe', 52.4, 4.9, 'compute'),
    city('de-fra-2', 'Frankfurt', 'Germany', 'Europe', 50.1, 8.7),
    city('it-mil', 'Milan', 'Italy', 'Europe', 45.5, 9.2, 'compute'),
    city('es-mad', 'Madrid', 'Spain', 'Europe', 40.4, -3.7, 'compute'),
    city('se-sto', 'Stockholm', 'Sweden', 'Europe', 59.3, 18.1, 'compute'),
    city('in-bom-2', 'Mumbai', 'India', 'Asia Pacific', 19.1, 72.9, 'compute', { left: true }),
    city('in-maa', 'Chennai', 'India', 'Asia Pacific', 13.1, 80.3),
    city('sg-sin-2', 'Singapore', 'Singapore', 'Asia Pacific', 1.4, 103.8),
    city('id-cgk', 'Jakarta', 'Indonesia', 'Asia Pacific', -6.2, 106.8, 'compute s3', { zone: 1 }),
    city('jp-tyo-3', 'Tokyo', 'Japan', 'Asia Pacific', 35.7, 139.7),
    city('jp-osa', 'Osaka', 'Japan', 'Asia Pacific', 34.7, 135.5, 'compute s3', { left: true }),
    city('ap-southeast', 'Sydney', 'Australia', 'Asia Pacific', -33.9, 151.2, ''),
    city('au-mel', 'Melbourne', 'Australia', 'Asia Pacific', -37.8, 145.0, 'compute', { left: true }),
];
export const AREAS: Area[] = ['North America', 'South America', 'Europe', 'Asia Pacific'];

// The nearest city of a list, along the surface of the earth
const RAD = Math.PI / 180;
const far = (a: Region, b: Region): number =>
    Math.acos(Math.min(1, Math.sin(a.lat * RAD) * Math.sin(b.lat * RAD) + Math.cos(a.lat * RAD) * Math.cos(b.lat * RAD) * Math.cos((a.lon - b.lon) * RAD)));
export const nearest = (to: Region, has: (one: Region) => boolean): Region =>
    REGIONS.filter(has).sort((a, b) => far(to, a) - far(to, b))[0];

// The S3 storage of a city : its own, or the nearest one at the usual price. Sydney has the one of Singapore, and not the dearer one of Jakarta
export const s3CityOf = (region: Region): Region => region.s3 ? region : nearest(region, one => one.s3 && !one.zone);

// Where a city is on world-dots.svg, in % : Miller's projection, from 170° W once around, from 78° N to 56° S (build-work/world-dots.js)
const miller = (lat: number): number => 1.25 * Math.log(Math.tan(Math.PI / 4 + 0.4 * lat * RAD)) / RAD;
const TOP = miller(78);
const HEIGHT = TOP - miller(-56);
export const MAP_RATIO = 360 / HEIGHT;
export const place = (one: { lat: number; lon: number }): { x: number; y: number } => ({ x: (one.lon + 170) / 3.6, y: (TOP - miller(one.lat)) / HEIGHT * 100 });

// The parts of the map one can move closer to : its middle in %, and how much larger it is drawn
export interface View { name: 'World' | Area; x: number; y: number; zoom: number }
const view = (name: Area, lat: number, lon: number, zoom: number): View => ({ name, ...place({ lat, lon }), zoom });
export const VIEWS: View[] = [
    { name: 'World', x: 50, y: 50, zoom: 1 },
    view('North America', 38, -98, 3.6),
    view('South America', -18, -58, 2.2),
    view('Europe', 50.5, 7, 5),
    view('Asia Pacific', -1, 115, 1.7),
];
