/**
 * The list of the videos for the two product tours : slug, title and length of each video of the website.
 *
 * A tour links a video by its slug : `https://apimaker.dev/videos/<slug>`. Only the website knows where a video is
 * hosted, and a slug never changes (generate.ts says so), so this list is all a tour needs : its tests prove every slug
 * of a step against it, and a step shows the length of its video from it.
 *
 * It reads src/app/videos/data/videos/*.ts, which generate.ts makes, and writes videos.generated.ts into the admin panel
 * and into Launchpad. generate.ts calls it at its end. It also runs alone (npm run tour-list), because generate.ts needs
 * the media of the videos.
 */
import * as fs from 'fs';
import * as path from 'path';

const WEBSITE = path.resolve(__dirname, '../..');
const FULL = path.resolve(WEBSITE, '..');
const VIDEOS = path.join(WEBSITE, 'src/app/videos/data/videos');
const TARGETS = [
    path.join(FULL, 'api_maker_fe_rust/src/app/shared/c/product-tour/videos.generated.ts'),
    path.join(FULL, 'api_maker_launchpad/frontend/src/tour/videos.generated.ts'),
];

interface ITourVideo {
    slug: string;
    title: string;
    seconds: number;
}

/** A value a generated file of a video holds, on its own line. */
function valueOf(source: string, name: string, file: string): string {
    const found = source.match(new RegExp(`^    ${name}: (.+),$`, 'm'));
    if (!found) throw new Error(`No ${name} in ${file}`);
    return found[1];
}

/** Every video of the website, by slug. */
export function tourVideos(): ITourVideo[] {
    return fs.readdirSync(VIDEOS)
        .filter(file => file.endsWith('.ts'))
        .sort()
        .map(file => {
            const source = fs.readFileSync(path.join(VIDEOS, file), 'utf8');
            return {
                slug: JSON.parse(valueOf(source, 'slug', file)),
                title: JSON.parse(valueOf(source, 'title', file)),
                seconds: Number(valueOf(source, 'seconds', file)),
            };
        });
}

function fileOf(videos: ITourVideo[]): string {
    const rows = videos.map(video => `    { slug: ${JSON.stringify(video.slug)}, title: ${JSON.stringify(video.title)}, seconds: ${video.seconds} },`);
    return [
        '/* eslint-disable */',
        '// Made by api_maker_website_rust/build-work/videos/tour-list.ts (npm run tour-list there) : do not edit.',
        'export interface ITourVideo {',
        '    slug: string;',
        '    title: string;',
        '    seconds: number;',
        '}',
        '',
        'export const TOUR_VIDEOS: ITourVideo[] = [',
        ...rows,
        '];',
        '',
    ].join('\n');
}

/** Writes the list into the two tours. A tour which is not there is left out : the website builds on its own. */
export function writeTourLists(): number {
    const text = fileOf(tourVideos());
    let written = 0;
    for (const target of TARGETS) {
        if (!fs.existsSync(path.dirname(path.dirname(target)))) continue;
        fs.mkdirSync(path.dirname(target), { recursive: true });
        if (fs.existsSync(target) && fs.readFileSync(target, 'utf8') === text) continue;
        fs.writeFileSync(target, text);
        written++;
    }
    return written;
}

if (require.main === module) {
    console.log(`✅  The list of the videos of the tours : ${writeTourLists()} files written or changed.`);
}
