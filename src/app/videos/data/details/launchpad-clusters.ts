// Made by build-work/videos/generate.ts (npm run generate-videos) from the video project : do not edit.
import type { VideoDetails } from '../../videos.types';

const DETAILS: VideoDetails = {
    learn: [
        "The canvas: drag and drop, and the drop says what it does",
        "More API Maker servers, and the gateway that follows them",
        "Caddy, Ferron and Pingap",
        "What the canvas refuses",
        "A MongoDB replica set, and MariaDB as a Galera cluster",
        "Menus, settings and the keyboard",
        "How a cluster is deployed"
    ],
    chapters: [
        {
            t: 0,
            title: "Intro"
        },
        {
            t: 17,
            title: "Clusters, the usual way"
        },
        {
            t: 74,
            title: "The canvas"
        },
        {
            t: 115,
            title: "More API Maker servers"
        },
        {
            t: 145,
            title: "The gateway"
        },
        {
            t: 199,
            title: "What the canvas refuses"
        },
        {
            t: 230,
            title: "Databases clustered"
        },
        {
            t: 284,
            title: "API Maker's MongoDB and Redis"
        },
        {
            t: 302,
            title: "MariaDB as a Galera cluster"
        },
        {
            t: 344,
            title: "Reverse proxies and domains"
        },
        {
            t: 405,
            title: "The keyboard"
        },
        {
            t: 423,
            title: "How a cluster is deployed"
        },
        {
            t: 450,
            title: "Recap"
        }
    ],
    tags: [
        "database cluster",
        "MongoDB replica set",
        "Galera cluster",
        "load balancer",
        "reverse proxy",
        "Caddy",
        "Lets Encrypt",
        "high availability"
    ],
    transcript: [
        {
            t: 0,
            title: "Intro",
            text: "You can design a cluster on a canvas. API Maker runs on several servers behind a gateway. Databases are clustered over the servers you pick. Reverse proxies get their own domains. And every rule is checked before anything is deployed."
        },
        {
            t: 18,
            title: "Clusters, the usual way",
            text: "A cluster usually means a lot of manual work. You set up replica sets, streaming replicas, and Galera by hand, node by node. You configure a load balancer, and update it for every new server. You get certificates, and renew them. And you draw it on a whiteboard that nothing checks. With Launchpad, you shift click the servers, and the database is clustered over them. The gateway follows every API Maker server you add."
        },
        {
            t: 46,
            text: "The reverse proxy gets and renews Let's Encrypt certificates. And the canvas refuses what cannot work, and says why. In this video: the canvas, more API Maker servers, the gateway and its load balancing, what the canvas refuses, clustered databases, the own MongoDB and Redis of API Maker, reverse proxies with their own domains, and how a cluster is deployed."
        },
        {
            t: 79,
            title: "The canvas",
            text: "Here is the architecture of production, on the load balanced layout. There is the gateway, app-1 for API Maker, and data. On the left is the palette, and on the right is every component. Drag PostgreSQL from the palette. The servers that can take it are outlined, and the one under the pointer says what the drop does. Drop it on data. Name it orders. It is saved. Click on a server to open its box."
        },
        {
            t: 108,
            text: "You can connect it, see what can be added there, and see what it runs, each with its own move and remove."
        },
        {
            t: 123,
            title: "More API Maker servers",
            text: "API Maker from the palette, onto a new server. app-2 is planned, and it runs API Maker. Now API Maker runs on two servers, and the gateway sends requests to both. It follows every API Maker server added later. API Maker runs on every one of them, free, with no license key."
        },
        {
            t: 146,
            title: "The gateway",
            text: "The gateway is Caddy, sending the requests to every API Maker server. You pick its load balancing: the fewest requests in progress, each server in turn, the same visitor on the same server, or active and standby. You can change its kind, to Ferron, written in Rust, or Pingap, built on Cloudflare Pingora. Caddy is the default. There are three reverse proxies. All of them get and renew certificates from Let's Encrypt by themselves."
        },
        {
            t: 178,
            text: "Caddy checks the API Maker servers, and reloads without dropping a connection. Ferron leaves out a server that fails, and tries the request on the next one. Pingap applies new routes and servers without dropping connections. A new configuration is checked first. If the reverse proxy refuses it, it stays as it was."
        },
        {
            t: 201,
            title: "What the canvas refuses",
            text: "Now drag the API Maker of app-1 onto app-2. app-2 runs it already, and the canvas says so, in red. The drop changes nothing. The same rules hold everywhere. API Maker runs once per server. There is one reverse proxy per server. Every Galera node is on its own server. A database that runs only on x86 cannot go on an ARM server. And a Full Docker environment is on one server."
        },
        {
            t: 238,
            title: "Databases clustered",
            text: "Click data, shift click app-1, and gateway. Three servers are picked. The panel lists what can be clustered over them: a MongoDB replica set, and PostgreSQL, MySQL, MariaDB, and Percona with their replicas. SQL Server, Oracle, and TiDB run as single nodes. Put MongoDB over them, as a replica set, with one member on each server, and the primary on data. Every member keeps a full copy of the data."
        },
        {
            t: 270,
            text: "When the primary stops, the others elect a new one within about ten seconds, and API Maker follows it by itself. Name it catalog. It is added, and drawn over the three servers with its replication."
        },
        {
            t: 284,
            title: "API Maker's MongoDB and Redis",
            text: "Pick the same three servers again. The own MongoDB of API Maker becomes a replica set over them. And once more. Its Redis becomes a cluster. The keys are shared out between at least three masters, each with its replica."
        },
        {
            t: 303,
            title: "MariaDB as a Galera cluster",
            text: "For the marketing data, put MariaDB over the three servers. It can be a primary with replicas, or a Galera cluster, where every node reads and writes. Name it marketing, and add it. Every cluster is drawn, server by server. PostgreSQL can be a primary with streaming replicas, synchronous if you want. MySQL and Percona can be a source with replicas. MariaDB can have replicas, or be a Galera cluster."
        },
        {
            t: 333,
            text: "MongoDB can be a replica set. In the panel of a database, its servers are chips. Choosing a second server turns a single node into a cluster, and back."
        },
        {
            t: 347,
            title: "Reverse proxies and domains",
            text: "Drag Caddy from the palette, onto app-1, next to its API Maker. It is a direct reverse proxy. It sends the requests only to the API Maker of its own server. Give its addresses: three domains of Calm Home, for the admin panel, the API, and the WebSockets, over HTTPS. Add an email, so that ZeroSSL takes over if Let's Encrypt ever fails. It is saved. Apps reach app-1 directly, and the gateway stays the entry of the environment."
        },
        {
            t: 380,
            text: "Right click on any component to open its menu. Here, the reverse proxy can become a second gateway, to every API Maker server. The Settings of the environment list every reverse proxy, with its addresses, and open the architecture on the one you want to change."
        },
        {
            t: 406,
            title: "The keyboard",
            text: "Everything on the canvas works with the keyboard too. Tab goes to a server or a component. Enter selects it, and Shift Enter adds a server to the selection. Shift F10 opens its menu. Delete removes what is selected, and Escape lets go."
        },
        {
            t: 424,
            title: "How a cluster is deployed",
            text: "When deployed, a cluster comes up in order. Every server is prepared, and its databases start. Then the replica sets and the clusters are formed. The replicas and the other nodes join. And the replication is checked. API Maker starts last. When several servers already serve traffic, it starts them one at a time, so the gateway always has one to send requests to."
        },
        {
            t: 450,
            title: "Recap",
            text: "To sum up. You drag and drop, and the drop says what it does. You add API Maker servers, and the gateway follows. Databases are clustered over the servers you pick. Reverse proxies get their own domains and certificates. And the canvas refuses what cannot work. API Maker. Build faster, spend smarter, deliver better."
        }
    ]
};

export default DETAILS;
