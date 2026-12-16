// Made by build-work/videos/generate.ts (npm run generate-videos) from the video project : do not edit.
import type { VideoDetails } from '../../videos.types';

const DETAILS: VideoDetails = {
    learn: [
        "One command, and no question : the settings are variables of the environment",
        "What the installer does, all at once, and its summary",
        "The new server in a browser : its status page and the admin panel",
        "systemd : a restart, a clean stop, a restart after a kill",
        "Where everything is : settings, logs, versions, data",
        "Upgrades from the admin panel, and more servers with Launchpad"
    ],
    chapters: [
        {
            t: 0,
            title: "Intro"
        },
        {
            t: 18,
            title: "A backend server, the usual way"
        },
        {
            t: 52,
            title: "The install"
        },
        {
            t: 154,
            title: "The new server"
        },
        {
            t: 170,
            title: "Running"
        },
        {
            t: 208,
            title: "Upgrades"
        },
        {
            t: 223,
            title: "More servers"
        },
        {
            t: 240,
            title: "Recap"
        }
    ],
    tags: [
        "install API Maker",
        "Ubuntu server setup",
        "self hosted backend",
        "systemd",
        "one command install",
        "VPS setup",
        "HTTPS Lets Encrypt"
    ],
    transcript: [
        {
            t: 0,
            title: "Intro",
            text: "One command on a fresh Ubuntu server installs API Maker version four, without a single question: Docker for the sandboxes, Redis, the Oracle client, API Maker run by systemd, and its own web server in front. In this video, it runs on a new server."
        },
        {
            t: 18,
            title: "A backend server, the usual way",
            text: "A backend server usually takes a lot of setup. You install a runtime, a process manager, and a web server, by hand. You run Redis in a container, with its password. You tune Linux for many connections. And you answer the questions of every script. With API Maker, one command does it all, at once, and asks nothing. In this video: the command, its settings, what it installs, the summary, the new server in a browser, systemd and a restart, the files, upgrades, and more servers."
        },
        {
            t: 52,
            title: "The install",
            text: "On the new server, as root, run one command. It downloads the installer from apimaker dot dev, and runs it with bash. First, it checks the server. Then it shows what it will install: the address of the server, API Maker on its ports, its own web server in front, its data in SQLite, Redis in Docker, and the Oracle client. It asks nothing. Each setting has a default, and each one is a variable of the environment."
        },
        {
            t: 84,
            text: "AM_LICENSE_KEY takes your license key. AM_API_DOMAIN and AM_PANEL_DOMAIN turn on HTTPS, with Let's Encrypt. AM_PROXY picks what answers on ports eighty and four four three: the built-in web server, Caddy, or nothing. And every setting of API Maker itself, named as API Maker names it, goes straight into its settings. Then it installs everything at once. Docker, for the sandboxes of your code. Packages, Redis, and the Oracle client. And API Maker, downloaded and checked."
        },
        {
            t: 121,
            text: "On a real server, it also sizes the swap, and the settings of Linux for many connections. Here, the server is a container, so its host decides. Then API Maker starts, and its built-in web server with it. The summary says how it runs: systemd keeps API Maker running, and starts it at boot. Then where everything is, the addresses of the admin panel, the APIs, and the web sockets, and the default users."
        },
        {
            t: 151,
            text: "Change their passwords at the first sign in."
        },
        {
            t: 154,
            title: "The new server",
            text: "In a browser, the address of the APIs answers with a small status page: all systems running. Slash ping answers too. And on the address of the server, the admin panel waits for its first sign in."
        },
        {
            t: 170,
            title: "Running",
            text: "systemd runs API Maker as the service api_maker_be. Now a restart. It answers again a moment later. The log shows a clean stop: every connection closed first. And if the process is killed, systemd starts it again by itself. Everything lives in the home folder of root. The settings are in config, in the file dot env. The logs are in logs. The program is in projects: one folder for each version, and current points to the one that runs."
        },
        {
            t: 204,
            text: "And the data of API Maker is in its own folder."
        },
        {
            t: 209,
            title: "Upgrades",
            text: "Upgrades come from the admin panel. Deploy API Maker takes the new version, checks it, and switches to it. The installer is for fresh servers only. On a server that has API Maker already, it stops at once."
        },
        {
            t: 224,
            title: "More servers",
            text: "More servers, a cluster, or clustered databases? The installer ends with API Maker Launchpad, the free desktop app. Over SSH, from your computer, it installs API Maker on servers you rent anywhere, and keeps them running."
        },
        {
            t: 241,
            title: "Recap",
            text: "To sum up. One command on a fresh Ubuntu server, and no question. Its settings, as variables of the environment. Docker, Redis, the Oracle client, and API Maker, all at once. Its own web server in front, with HTTPS. Upgrades from the admin panel. And Launchpad, for every next server. API Maker. Build faster, spend smarter, deliver better."
        }
    ]
};

export default DETAILS;
