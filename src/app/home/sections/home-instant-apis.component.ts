import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FeatureCodeLang, FeatureToken, highlightCode } from '../../features/feature-page/feature-code';

interface Sample {
    id: string;
    label: string;
    icon: string;       // Font Awesome class
    file: string;
    lang: FeatureCodeLang;
    code: string;
}

/*
 * Instant APIs : one generated API called from the languages people use, and what it answers. The request is the same in every
 * tab : GET on the products table with a filter, a sort and a limit, as documented for the generated APIs.
 */
const SAMPLES: Sample[] = [
    {
        id: 'curl', label: 'cURL', icon: 'fa-solid fa-terminal', file: 'terminal', lang: 'bash',
        code: [
            'curl -G https://api.example.com/api/gen/admin/shop/main/products \\',
            '  --data-urlencode \'find={"stock":{"$gt":0}}\' \\',
            '  -d sort=-price -d limit=2 \\',
            '  -H "x-am-authorization: $API_USER_TOKEN"',
        ].join('\n'),
    },
    {
        id: 'js', label: 'JavaScript', icon: 'fa-brands fa-js', file: 'products.js', lang: 'ts',
        code: [
            'const params = new URLSearchParams({',
            '  find: JSON.stringify({ stock: { $gt: 0 } }),',
            '  sort: \'-price\', limit: \'2\',',
            '});',
            'const res = await fetch(',
            '  `https://api.example.com/api/gen/admin/shop/main/products?${params}`,',
            '  { headers: { \'x-am-authorization\': token } },',
            ');',
            'const { data } = await res.json();',
        ].join('\n'),
    },
    {
        id: 'python', label: 'Python', icon: 'fa-brands fa-python', file: 'products.py', lang: 'ts',
        code: [
            'import json, requests',
            '',
            'res = requests.get(',
            '    "https://api.example.com/api/gen/admin/shop/main/products",',
            '    params={"find": json.dumps({"stock": {"$gt": 0}}),',
            '            "sort": "-price", "limit": 2},',
            '    headers={"x-am-authorization": token},',
            ')',
            'products = res.json()["data"]',
        ].join('\n'),
    },
    {
        id: 'flutter', label: 'Flutter', icon: 'fa-solid fa-mobile-screen', file: 'products.dart', lang: 'ts',
        code: [
            'final uri = Uri.https(\'api.example.com\',',
            '    \'/api/gen/admin/shop/main/products\', {',
            '  \'find\': jsonEncode({\'stock\': {\'\\$gt\': 0}}),',
            '  \'sort\': \'-price\', \'limit\': \'2\',',
            '});',
            'final res = await http.get(uri,',
            '    headers: {\'x-am-authorization\': token});',
            'final products = jsonDecode(res.body)[\'data\'];',
        ].join('\n'),
    },
    {
        id: 'swift', label: 'Swift', icon: 'fa-brands fa-swift', file: 'Products.swift', lang: 'ts',
        code: [
            'var url = URLComponents(string:',
            '  "https://api.example.com/api/gen/admin/shop/main/products")!',
            'url.queryItems = [',
            '  URLQueryItem(name: "find", value: #"{"stock":{"$gt":0}}"#),',
            '  URLQueryItem(name: "sort", value: "-price"),',
            '  URLQueryItem(name: "limit", value: "2"),',
            ']',
            'var req = URLRequest(url: url.url!)',
            'req.setValue(token, forHTTPHeaderField: "x-am-authorization")',
            'let (data, _) = try await URLSession.shared.data(for: req)',
        ].join('\n'),
    },
];

const RESPONSE = [
    '{',
    '  "success": true,',
    '  "statusCode": 200,',
    '  "data": [',
    '    { "_id": "66fa1c…", "name": "Monitor", "price": 199, "stock": 5 },',
    '    { "_id": "66fa1d…", "name": "Keyboard", "price": 49, "stock": 12 }',
    '  ]',
    '}',
].join('\n');

@Component({
    selector: 'app-home-instant-apis',
    standalone: true,
    imports: [RouterLink],
    templateUrl: './home-instant-apis.component.html',
    styleUrl: './home-instant-apis.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomeInstantApisComponent {
    // Colored once : the prerendered page already has the colors of every tab
    readonly samples = SAMPLES.map(sample => ({ ...sample, lines: highlightCode(sample.code, sample.lang) }));
    readonly response: FeatureToken[][] = highlightCode(RESPONSE, 'json');
    readonly active = signal('curl');
    readonly copied = signal(false);

    readonly frontends: [string, string][] = [
        ['fa-brands fa-react', 'React'], ['fa-brands fa-angular', 'Angular'], ['fa-brands fa-vuejs', 'Vue'],
        ['fa-solid fa-mobile-screen', 'Flutter'], ['fa-brands fa-apple', 'iOS'], ['fa-brands fa-android', 'Android'],
        ['fa-brands fa-node-js', 'Node.js'], ['fa-brands fa-java', 'Java'], ['fa-brands fa-php', 'PHP'],
    ];

    select(id: string): void {
        this.active.set(id);
        this.copied.set(false);
    }

    // Arrow keys move between the tabs, as in any tab list
    onKey(event: KeyboardEvent, index: number): void {
        const step = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
        if (!step) return;
        event.preventDefault();
        const next = this.samples[(index + step + this.samples.length) % this.samples.length];
        this.select(next.id);
        (event.currentTarget as HTMLElement).parentElement?.querySelector<HTMLElement>(`[data-id="${next.id}"]`)?.focus();
    }

    copy(): void {
        const sample = this.samples.find(s => s.id === this.active());
        if (!sample || typeof navigator === 'undefined' || !navigator.clipboard) return;
        navigator.clipboard.writeText(sample.code).then(() => {
            this.copied.set(true);
            setTimeout(() => this.copied.set(false), 1600);
        }, () => undefined);
    }
}
