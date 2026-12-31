#!/usr/bin/env python3
"""
Counts what open source projects do with Supabase, for the dataset open_source_supabase_projects : writes
build-work/datasets/open-source-supabase-projects.json. Run it by hand, then `npm run generate-datasets` :

    python3 -I build-work/datasets-projects.py <folder for its cache>

It asks GitHub for the repositories with the topic « supabase » and 100 stars or more (3 requests, no token), then reads the
supabase/ folder of each one with git : the names of its files, and the SQL of its migrations. No code of a repository runs. A folder
of tests, examples of a tool or vendored code does not count, nor the repositories of Supabase itself. About fifteen minutes ; what is in
the cache is not fetched again, so delete the cache for fresh numbers.

What is counted are statements in migration files. A table made, dropped and made again counts twice, and what somebody clicked in
Supabase's Studio is not there : the numbers say how much SQL a project keeps, not whether it is safe.
"""
import concurrent.futures, datetime, json, os, re, shutil, subprocess, sys

CACHE = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else sys.exit(__doc__)
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'datasets', 'open-source-supabase-projects.json')
STARS = 100
OWN = {'supabase', 'supabase-community'}
ENV = {**os.environ, 'GIT_TERMINAL_PROMPT': '0', 'GIT_LFS_SKIP_SMUDGE': '1'}
GIT = ['git', '-c', 'core.symlinks=false', '-c', 'core.hooksPath=/dev/null', '-c', 'gc.auto=0']
NOT = re.compile(r'(^|/)(node_modules|tests?|e2e|fixtures?|__tests__|vendor|patches)/', re.I)
COUNTS = {
    'tables': r'\bcreate\s+(?:unlogged\s+)?table\b',
    'policies': r'\bcreate\s+policy\b',
    'functions': r'\bcreate\s+(?:or\s+replace\s+)?function\b',
    'triggers': r'\bcreate\s+(?:or\s+replace\s+)?(?:constraint\s+)?trigger\b',
}
USES = {
    'storage': r'storage\.(?:buckets|objects)',
    'realtime': r'supabase_realtime|realtime\.',
    'cron': r'\bcron\.schedule\b',
    'vector': r'\bvector\s*\(|extension\s+(?:if\s+not\s+exists\s+)?"?vector\b',
}


def search():
    found = {}
    for page in (1, 2, 3):
        file = f'{CACHE}/t{page}.json'
        if not os.path.exists(file):
            address = f'https://api.github.com/search/repositories?q=topic:supabase+stars:%3E%3D{STARS}+fork:false&sort=stars&order=desc&per_page=100&page={page}'
            subprocess.run(['curl', '-sf', '--max-time', '30', '-o', file, address], check=True)
        answer = json.load(open(file))
        for repo in answer['items']:
            found[repo['full_name']] = repo
    if len(found) < answer['total_count']:
        sys.exit(f"GitHub has {answer['total_count']} repositories, and three pages hold {len(found)} : ask for more pages")
    return {name: repo for name, repo in found.items() if name.split('/')[0].lower() not in OWN}


def git(folder, *words, limit=120):
    return subprocess.run([*GIT, '-C', folder, *words], env=ENV, timeout=limit, check=True, capture_output=True).stdout


def read(name):
    """What a repository keeps in its supabase/ folder ; its SQL is fetched when it has migrations."""
    kept, folder = (f"{CACHE}/{kind}/{name.replace('/', '__')}" for kind in ('repo', 'clone'))
    if os.path.exists(f'{kept}.json'):
        return json.load(open(f'{kept}.json'))
    shutil.rmtree(folder, ignore_errors=True)
    try:
        subprocess.run([*GIT, 'clone', '-q', '--filter=blob:none', '--no-checkout', '--depth', '1', '--no-tags', f'https://github.com/{name}.git', folder],
                       env=ENV, timeout=300, check=True, capture_output=True)
        files = [file for file in git(folder, 'ls-tree', '-r', '--name-only', '-z', 'HEAD').decode('utf8', 'replace').split('\0') if file and not NOT.search(file)]
        migrations = [file for file in files if re.search(r'(^|/)supabase/migrations/(.+/)?[^/]+\.sql$', file)]
        project = {
            'commit': git(folder, 'rev-parse', 'HEAD').decode().strip(),
            'migrations': len(migrations),
            'functions': sum(1 for file in files if re.search(r'(^|/)supabase/functions/[^_/][^/]*/index\.(ts|js|tsx)$', file)),
            'sql': None,
        }
        if migrations:
            roots = sorted({re.match(r'(.*?supabase/migrations)/', file).group(1) for file in migrations})
            git(folder, 'checkout', '-q', 'HEAD', '--', *roots, limit=900)
            counts, uses = dict.fromkeys(COUNTS, 0), dict.fromkeys(USES, False)
            for file in (os.path.join(folder, file) for file in migrations):
                if os.path.islink(file) or not os.path.isfile(file):
                    continue
                with open(file, errors='replace') as opened:
                    sql = opened.read()
                sql = re.sub(r'--[^\n]*', ' ', re.sub(r'/\*.*?\*/', ' ', sql, flags=re.S)).lower()
                for key, words in COUNTS.items():
                    counts[key] += len(re.findall(words, sql))
                for key, words in USES.items():
                    uses[key] = uses[key] or bool(re.search(words, sql))
            project['sql'] = {**counts, **uses}
        json.dump(project, open(f'{kept}.json', 'w'))
        return project
    finally:
        shutil.rmtree(folder, ignore_errors=True)


def main():
    for folder in ('repo', 'clone'):
        os.makedirs(f'{CACHE}/{folder}', exist_ok=True)
    repos = search()
    with concurrent.futures.ThreadPoolExecutor(8) as pool:
        asked = {name: pool.submit(read, name) for name in repos}
    rows, failed = [], []
    for name, answer in asked.items():
        if answer.exception():
            failed.append(name)
            continue
        project, repo = answer.result(), repos[name]
        if not project['migrations'] and not project['functions']:
            continue
        sql = project['sql'] or {}
        license_id = (repo['license'] or {}).get('spdx_id')
        rows.append({
            'repository': name,
            'url': repo['html_url'],
            'description': re.sub(r'\s+', ' ', repo['description'] or '').strip() or None,
            'language': repo['language'],
            'license': 'Other' if license_id == 'NOASSERTION' else license_id,
            'stars': repo['stargazers_count'],
            'lastPush': repo['pushed_at'][:10],
            'migrations': project['migrations'],
            'edgeFunctions': project['functions'],
            **{key: sql.get(key, 0) for key in COUNTS},
            **{key: sql.get(key, False) for key in USES},
            'commit': project['commit'],
        })
    if failed:
        sys.exit(f"Not read, run it again : {', '.join(failed)}")
    rows.sort(key=lambda row: (-row['stars'], row['repository']))
    read_on = datetime.date.fromtimestamp(os.path.getmtime(f'{CACHE}/t1.json')).isoformat()
    with open(OUT, 'w') as out:
        json.dump({'read': read_on, 'stars': STARS, 'searched': len(repos), 'rows': rows}, out, indent=1, ensure_ascii=False)
        out.write('\n')
    print(f'datasets: {len(rows)} projects of {len(repos)} repositories, read on {read_on}')


main()
