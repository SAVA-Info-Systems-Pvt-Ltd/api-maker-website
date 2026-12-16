#!/usr/bin/env python3
"""The StackScript of API Maker on Linode (Akamai Cloud) : created, updated, made public.

    python3 publish.py create              a new StackScript, private
    python3 publish.py update ID [NOTE]    a new revision of it : script, label, description, images of this folder
    python3 publish.py public ID --yes     anyone can find and deploy it. Linode : a public StackScript can never be
                                           made private again.
    python3 publish.py show ID             what Linode has (its fields as it read them from the script)

The token (scope StackScripts : read/write) : LINODE_TOKEN, else `linode_token` of the JSON file LINODE_TOKEN_FILE.
It is never printed.
"""
import json
import os
import sys
import urllib.error
import urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
API = 'https://api.linode.com/v4/linode/stackscripts'

LABEL = 'API Maker - Self-hosted backend engine: secure REST APIs for MongoDB, PostgreSQL, MySQL, Supabase | AppWrite Alternative'
IMAGES = ['linode/ubuntu22.04', 'linode/ubuntu24.04', 'linode/ubuntu26.04']


def token():
    value = os.environ.get('LINODE_TOKEN', '').strip()
    if value:
        return value
    path = os.environ.get('LINODE_TOKEN_FILE', '')
    if not path:
        sys.exit('Give LINODE_TOKEN, or LINODE_TOKEN_FILE (a JSON file with linode_token).')
    with open(path) as handle:
        return json.load(handle)['linode_token']


def api(method, url, body=None):
    data = json.dumps(body).encode() if body is not None else None
    request = urllib.request.Request(url, data=data, method=method, headers={
        'Authorization': 'Bearer ' + token(), 'Content-Type': 'application/json'})
    try:
        with urllib.request.urlopen(request, timeout=60) as answer:
            return json.load(answer)
    except urllib.error.HTTPError as error:
        sys.exit(f'{method} {url} : HTTP {error.code} : {error.read().decode(errors="replace")}')


def read(name):
    with open(os.path.join(HERE, name)) as handle:
        return handle.read()


def fields():
    return {'label': LABEL, 'description': read('description.txt').strip(), 'images': IMAGES,
            'script': read('stackscript.sh')}


def summary(answer):
    keep = ('id', 'label', 'is_public', 'images', 'updated', 'deployments_total', 'deployments_active')
    out = {key: answer.get(key) for key in keep}
    out['user_defined_fields'] = [field.get('name') for field in answer.get('user_defined_fields', [])]
    print(json.dumps(out, indent=2))


def main(args):
    if len(LABEL) > 128:
        sys.exit(f'The label has {len(LABEL)} characters : 128 at most.')
    command = args[0] if args else ''
    if command == 'create':
        summary(api('POST', API, {**fields(), 'is_public': False, 'rev_note': 'First version'}))
    elif command == 'update' and len(args) >= 2:
        summary(api('PUT', f'{API}/{int(args[1])}', {**fields(), 'rev_note': args[2] if len(args) > 2 else 'Update'}))
    elif command == 'public' and len(args) == 3 and args[2] == '--yes':
        summary(api('PUT', f'{API}/{int(args[1])}', {'is_public': True}))
    elif command == 'show' and len(args) == 2:
        summary(api('GET', f'{API}/{int(args[1])}'))
    else:
        sys.exit(__doc__)


if __name__ == '__main__':
    main(sys.argv[1:])
