import { ScriptTarget } from './one-click-install.script';

/*
 * The clouds of the page /api-maker-one-click-install-options : where each one takes a script at the creation of a
 * server, in the words of its own console. Checked against their documentation on 7 Dec 2026 (AWS EC2 and Lightsail,
 * Azure, Google Cloud, DigitalOcean, Hetzner, Vultr, Oracle Cloud, OVHcloud, UpCloud). Consoles change their labels :
 * check the documentation of a cloud before changing its steps.
 *
 * Akamai Cloud (Linode) has the StackScript of API Maker (marketplace/linode) : one click, no script to paste.
 * Hostinger (post-install scripts through its API only) and Contabo (no box seen in its order form) are left out.
 *
 * In steps, ports and notes : <b> marks the label of a button or a box, {ports} the ports API Maker answers on.
 */

/** The StackScript of API Maker in Cloud Manager : its page has the button Deploy New Linode. */
export const LINODE_STACKSCRIPT_URL = 'https://cloud.linode.com/stackscripts/2351974';

export type CloudId = 'linode' | 'aws' | 'lightsail' | 'azure' | 'gcp' | 'digitalocean' | 'hetzner' | 'vultr' | 'oracle'
    | 'ovh' | 'upcloud' | 'other';

export interface CloudMark {
    icon?: string;      // a brand of Font Awesome
    text?: string;      // else letters
    bg: string;
    fg?: string;        // white when not given
}

export interface Cloud {
    id: CloudId;
    name: string;
    tile: string;
    way: string;
    mark: CloudMark;
    oneClick?: boolean;
    target?: ScriptTarget;
    steps: string[];
    ports: string;
    note?: string;
    console?: { text: string; url: string };
}

const AWS_MARK: CloudMark = { icon: 'fa-brands fa-aws', bg: '#232f3e', fg: '#ff9900' };

export const CLOUDS: Cloud[] = [
    {
        id: 'linode',
        name: 'Akamai Cloud (Linode)',
        tile: 'Akamai Cloud',
        way: 'StackScript',
        mark: { icon: 'fa-brands fa-linode', bg: '#00a95c' },
        oneClick: true,
        steps: [
            'Open the StackScript of API Maker and press <b>Deploy New Linode</b>.',
            'Choose a region, an image (<b>Ubuntu 22.04, 24.04 or 26.04 LTS</b>) and a plan. A 1 GB Nanode is enough to start.',
            'Fill in the fields you need. Every field is optional: they wait under <b>Advanced Options</b>.',
            'Set a root password and press <b>Create Linode</b>.',
        ],
        ports: 'If Cloud Manager asks for a firewall, choose one which lets in ports {ports}, or <b>No firewall</b>.',
        console: { text: 'Open the StackScript', url: LINODE_STACKSCRIPT_URL },
    },
    {
        id: 'aws',
        name: 'Amazon EC2',
        tile: 'AWS EC2',
        way: 'User data',
        mark: AWS_MARK,
        target: { where: 'AWS EC2: paste it into Advanced details > User data.' },
        steps: [
            'In the EC2 console, press <b>Launch instance</b>. Choose <b>Ubuntu Server 24.04 LTS</b> (or 22.04, 26.04), on x86 or Arm.',
            'Choose an instance type with 1 GB of memory or more. In <b>Configure storage</b>, give it 20 GiB or more: the default is 8 GiB.',
            'In <b>Network settings</b>, tick <b>Allow HTTPS traffic from the internet</b> and <b>Allow HTTP traffic from the internet</b>.',
            'Open <b>Advanced details</b>, paste the script into <b>User data</b>, then press <b>Launch instance</b>.',
        ],
        ports: 'The security group must let in ports {ports}: the two boxes of step 3 do it for 80 and 443.',
        note: 'The public IP changes when the instance stops. Give it an <b>Elastic IP</b> before you point a domain to it.',
        console: { text: 'Open the EC2 console', url: 'https://console.aws.amazon.com/ec2/home#LaunchInstances:' },
    },
    {
        id: 'lightsail',
        name: 'Amazon Lightsail',
        tile: 'Lightsail',
        way: 'Launch script',
        mark: AWS_MARK,
        target: { where: 'Amazon Lightsail: paste it into + Add launch script.' },
        steps: [
            'Press <b>Create instance</b>. Choose <b>Linux/Unix</b>, then <b>OS Only</b> and <b>Ubuntu 24.04 LTS</b> (or 22.04).',
            'Choose <b>+ Add launch script</b> and paste the script.',
            'Choose a plan with 1 GB of memory or more, then press <b>Create instance</b>.',
        ],
        ports: 'Lightsail lets in SSH (22) and HTTP (80) only. In the <b>Networking</b> tab of the instance, add the other ports API Maker answers on ({ports}): HTTPS (443) by default.',
        note: 'The public IP changes when the instance stops. Attach a <b>static IP</b> before you point a domain to it.',
        console: { text: 'Open Lightsail', url: 'https://lightsail.aws.amazon.com/ls/webapp/create/instance' },
    },
    {
        id: 'azure',
        name: 'Microsoft Azure',
        tile: 'Azure',
        way: 'Custom data',
        mark: { icon: 'fa-brands fa-microsoft', bg: '#0078d4' },
        target: { where: 'Microsoft Azure: paste it into Advanced > Custom data.' },
        steps: [
            'Press <b>Create</b> &gt; <b>Virtual machine</b>. Image: <b>Ubuntu Server 24.04 LTS</b> (or 22.04). Size: 1 GB of memory or more.',
            'In <b>Inbound port rules</b>, allow <b>HTTP (80)</b>, <b>HTTPS (443)</b> and <b>SSH (22)</b>.',
            'On the <b>Advanced</b> tab, paste the script into <b>Custom data</b>.',
            'Press <b>Review + create</b>, then <b>Create</b>.',
        ],
        ports: 'The network security group must let in ports {ports}: step 2 does it for 80 and 443.',
        note: 'The portal says the deployment is complete while API Maker still installs: give it a few minutes more.',
        console: { text: 'Open the Azure portal', url: 'https://portal.azure.com/#create/Microsoft.VirtualMachine' },
    },
    {
        id: 'gcp',
        name: 'Google Cloud',
        tile: 'Google Cloud',
        way: 'Startup script',
        mark: { icon: 'fa-brands fa-google', bg: '#4285f4' },
        target: { where: 'Google Cloud: paste it into Advanced > Automation > Startup script.' },
        steps: [
            'In Compute Engine, press <b>Create instance</b>. Choose a machine type with 1 GB of memory or more.',
            'In <b>OS and storage</b>, choose <b>Ubuntu 24.04 LTS</b> (or 22.04) and a boot disk of 20 GB or more: the default is 10 GB.',
            'In <b>Networking</b>, tick <b>Allow HTTP traffic</b> and <b>Allow HTTPS traffic</b>.',
            'In <b>Advanced</b>, under <b>Automation</b>, paste the script into <b>Startup script</b>. Press <b>Create</b>.',
        ],
        ports: 'The firewall of the network must let in ports {ports}: the two boxes of step 3 do it for 80 and 443.',
        note: 'Google Cloud runs a startup script at every boot. Once API Maker is installed, the script does nothing.',
        console: { text: 'Open Compute Engine', url: 'https://console.cloud.google.com/compute/instancesAdd' },
    },
    {
        id: 'digitalocean',
        name: 'DigitalOcean',
        tile: 'DigitalOcean',
        way: 'User data',
        mark: { icon: 'fa-brands fa-digital-ocean', bg: '#0069ff' },
        target: { where: 'DigitalOcean: paste it into Advanced Options > Add Initialization scripts > User data.' },
        steps: [
            'Press <b>Create</b> &gt; <b>Droplets</b>. Choose a region and the <b>Ubuntu</b> image: 22.04, 24.04 or 26.04 LTS.',
            'Choose a size with 1 GB of memory or more.',
            'Open <b>Advanced Options</b>, tick <b>Add Initialization scripts</b>, and paste the script into the <b>User data</b> box.',
            'Press <b>Create Droplet</b>.',
        ],
        ports: 'A Droplet lets every port in unless you add a Cloud Firewall. If you add one, let in ports {ports}.',
        console: { text: 'Open DigitalOcean', url: 'https://cloud.digitalocean.com/droplets/new' },
    },
    {
        id: 'hetzner',
        name: 'Hetzner Cloud',
        tile: 'Hetzner',
        way: 'Cloud config',
        mark: { text: 'H', bg: '#d50c2d' },
        target: { where: 'Hetzner Cloud: paste it into Cloud config.' },
        steps: [
            'Open your project and create a server. Choose a location and the <b>Ubuntu</b> image: 22.04, 24.04 or 26.04.',
            'Choose a type, x86 or Arm64: each one has the memory API Maker needs.',
            'Paste the script into the <b>Cloud config</b> box.',
            'Press <b>Create &amp; Buy now</b>.',
        ],
        ports: 'A server lets every port in unless you add a Hetzner Firewall. If you add one, let in ports {ports}.',
        console: { text: 'Open the Hetzner Console', url: 'https://console.hetzner.com/' },
    },
    {
        id: 'vultr',
        name: 'Vultr',
        tile: 'Vultr',
        way: 'Cloud-Init User-Data',
        mark: { text: 'V', bg: '#007bfc' },
        target: { where: 'Vultr: paste it into Additional Features > Cloud-Init User-Data.' },
        steps: [
            'Press <b>Deploy</b>. Choose a location, a plan with 1 GB of memory or more, and the <b>Ubuntu</b> image: 22.04, 24.04 or 26.04 LTS.',
            'In <b>Additional Features</b>, tick <b>Cloud-Init User-Data</b> and paste the script.',
            'Press <b>Deploy Now</b>.',
        ],
        ports: 'When ufw is on, the installer lets in ports {ports} itself. If you add a Vultr Firewall group, let them in there too.',
        console: { text: 'Open Vultr', url: 'https://my.vultr.com/deploy/' },
    },
    {
        id: 'oracle',
        name: 'Oracle Cloud',
        tile: 'Oracle Cloud',
        way: 'Cloud-init script',
        mark: { text: 'O', bg: '#c74634' },
        target: {
            where: 'Oracle Cloud: Show advanced options > Management > Paste cloud-init script.',
            openIptables: true,
        },
        steps: [
            'In <b>Compute</b> &gt; <b>Instances</b>, press <b>Create instance</b>. Image: <b>Canonical Ubuntu 24.04</b> (or 22.04). Shape: Ampere (Arm) or AMD, with 1 GB of memory or more.',
            'Press <b>Show advanced options</b>. On the <b>Management</b> tab, choose <b>Paste cloud-init script</b> and paste the script.',
            'Press <b>Create</b>.',
            'In the <b>security list</b> of the subnet, add ingress rules for ports {ports}.',
        ],
        ports: 'The images of Ubuntu of Oracle Cloud let in SSH only. The script lets in ports {ports} on the server, and the security list of step 4 on the network.',
        console: { text: 'Open Oracle Cloud', url: 'https://cloud.oracle.com/compute/instances/create' },
    },
    {
        id: 'ovh',
        name: 'OVHcloud Public Cloud',
        tile: 'OVHcloud',
        way: 'Post-installation script',
        mark: { text: 'OVH', bg: '#000e9c' },
        target: { where: 'OVHcloud Public Cloud: paste it into Post-installation script.' },
        steps: [
            'In your Public Cloud project, open <b>Instances</b> and press <b>Create instance</b>.',
            'Choose a model with 1 GB of memory or more, a region, and the <b>Ubuntu</b> image: 22.04, 24.04 or 26.04.',
            'Paste the script into <b>Post-installation script</b>, then create the instance.',
        ],
        ports: 'If the network of the instance filters ports, let in ports {ports}.',
        console: { text: 'Open the OVHcloud Control Panel', url: 'https://www.ovh.com/manager/#/public-cloud/' },
    },
    {
        id: 'upcloud',
        name: 'UpCloud',
        tile: 'UpCloud',
        way: 'Initialization script',
        mark: { text: 'U', bg: '#7b00ff' },
        target: { where: 'UpCloud: paste it into Initialization script.' },
        steps: [
            'Press <b>Deploy server</b>. Choose a location, a plan with 1 GB of memory or more, and <b>Ubuntu Server</b> 22.04, 24.04 or 26.04.',
            'Paste the script into <b>Initialization script</b>. Keep <b>Metadata</b> on: cloud-init reads the script from it.',
            'Press <b>Deploy</b>.',
        ],
        ports: 'If you turn on the firewall of the server, let in ports {ports}.',
        console: { text: 'Open UpCloud', url: 'https://hub.upcloud.com/deploy' },
    },
    {
        id: 'other',
        name: 'Any other cloud',
        tile: 'Any other cloud',
        way: 'User data or SSH',
        mark: { icon: 'fa-solid fa-cloud', bg: '#475569' },
        target: { where: 'Paste it into the box for a script of your cloud:\nUser data, Cloud-init, Cloud config, Startup script or Custom data.' },
        steps: [
            'Create a server with <b>Ubuntu 22.04, 24.04 or 26.04 LTS</b>, 1 GB of memory and 20 GB of disk or more.',
            'On the create page, find the box for a script. Its name changes from cloud to cloud: <b>User data</b>, <b>Cloud-init</b>, <b>Cloud config</b>, <b>Startup script</b> or <b>Custom data</b>.',
            'Paste the script there and create the server.',
            'No such box? Sign in to the new server over SSH and paste the one line of this page.',
        ],
        ports: 'If your cloud has a firewall, let in ports {ports}.',
    },
];
