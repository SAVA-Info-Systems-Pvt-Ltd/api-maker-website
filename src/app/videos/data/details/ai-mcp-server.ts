// Made by build-work/videos/generate.ts (npm run generate-videos) from the video project : do not edit.
import type { VideoDetails } from '../../videos.types';

const DETAILS: VideoDetails = {
    learn: [
        "Turn the AI MCP Server on, and the one address of your account",
        "Connect Claude: the page Allow access, OAuth and what the app may do",
        "Claude Code from a terminal, and personal tokens for scripts",
        "An AI app builds and tests an API in your account",
        "Risky steps that wait for your yes, the Activity of every call, and Undo",
        "ChatGPT, Lovable, Bolt and the data door"
    ],
    chapters: [
        {
            t: 0,
            title: "Intro"
        },
        {
            t: 13,
            title: "AI apps that cannot see your backend"
        },
        {
            t: 59,
            title: "What MCP is"
        },
        {
            t: 111,
            title: "Turn it on"
        },
        {
            t: 179,
            title: "Connect an app"
        },
        {
            t: 239,
            title: "Work in the account"
        },
        {
            t: 283,
            title: "Stay in control"
        },
        {
            t: 391,
            title: "More apps"
        },
        {
            t: 417,
            title: "Safe by design"
        },
        {
            t: 439,
            title: "Recap"
        }
    ],
    tags: [
        "mcp",
        "model context protocol",
        "mcp server",
        "claude connector",
        "chatgpt apps",
        "cursor mcp",
        "lovable",
        "bolt",
        "claude code",
        "oauth",
        "ai agent",
        "backend",
        "custom api"
    ],
    transcript: [
        {
            t: 0,
            title: "Intro",
            text: "The AI MCP Server. Connect Claude, ChatGPT, Cursor, Lovable or Bolt to your account. They build in it as far as you allow, and every risky step waits for your yes."
        },
        {
            t: 14,
            title: "AI apps that cannot see your backend",
            text: "Your team already works with AI apps. Claude writes code, Cursor edits your files, and Lovable builds front ends. But none of them can see your backend. So you copy your tables and your logs into the chat, by hand. You paste its code back into the panel, and you hope it runs. Some teams even give the AI a password of the database, and hope it only reads. And later, nobody can say what the AI changed."
        },
        {
            t: 42,
            text: "The AI MCP Server turns this around. Your AI app connects to your account, with one address. You sign in, and you choose what it may do. Risky steps wait for your yes. And every call is written down, and every change can be undone."
        },
        {
            t: 59,
            title: "What MCP is",
            text: "First, a few words about MCP. The Model Context Protocol is an open standard. An AI app that speaks it can find the tools a server offers, and call them, by itself. Claude, ChatGPT, Cursor, VS Code, Lovable and Bolt all speak it. Your AI app sends each request to one address of your account. API Maker checks who sends it, and what that connection may do. Then it runs the tool: it reads your tables, saves a file, or runs your tests."
        },
        {
            t: 92,
            text: "And the answer goes back into the chat. In this video: we turn it on and find the address, we connect Claude, and see the page Allow access, an AI app builds an API in our account, we answer a risky step, read the activity, and undo a change, and we connect other apps."
        },
        {
            t: 111,
            title: "Turn it on",
            text: "Let us begin. On the dashboard, open AI MCP Server. It stays off until somebody turns it on, for each account, and the page says what happens next. You give one address to your AI app. You sign in, and you choose what it may do. It also says it plainly: what the AI reads goes to the company that makes it. Your secrets are never sent. Now say what this server is."
        },
        {
            t: 140,
            text: "On development, AI apps may build. On production, they only look. Click Turn on. The tab Connect shows the address of your account. It is one address, for every AI app. Below it, pick your app. Each one gets its own steps, written for this address. For Claude, press Open Claude. Claude opens, with the name and the address filled in. For Cursor, one click installs it, or you copy the lines into its file."
        },
        {
            t: 170,
            text: "ChatGPT gets its own steps, and a note: changing things needs a business plan. And at the bottom, a few things to try first."
        },
        {
            t: 179,
            title: "Connect an app",
            text: "When Claude connects, it opens a page of your own admin panel: Allow access. It says which app asks, and that it is a known app. It also says where the browser goes back to, which account, and which door. Then you choose what Claude may do. Look only reads. Builder also makes items, runs code, and changes tables. You choose how long it stays connected. Allow sends the browser back to Claude, with a code."
        },
        {
            t: 208,
            text: "Claude trades that code for its tokens. API Maker never gives it your password, or a secret. Apps on your computer connect the same way. In Claude Code, one command adds the server. Then type slash M C P, choose the server, and press Authenticate. The same page Allow access opens in your browser. A script, or a pipeline, uses a personal token instead. It is shown only once. API Maker keeps only its hash."
        },
        {
            t: 240,
            title: "Work in the account",
            text: "Now let us use it. We ask Claude: what is in my account? Claude calls the tool get overview, and API Maker answers with the instances, the databases, the APIs and the tests of Calm Home. So Claude knows the account, without one line copied by hand. Calm Home needs an API for its mobile app: the top customers of the month. We ask for it in plain words. Claude reads the two tables first."
        },
        {
            t: 268,
            text: "The orders are in MySQL, and the customers are in PostgreSQL. Then it saves a new custom API, and calls it, to check its answer. The API is in the account now, like any API the team wrote, with its code, and its history."
        },
        {
            t: 284,
            title: "Stay in control",
            text: "Some steps are risky, and making an API public is one of them. When Claude asks for it, the call does not run. It waits for a person. Open the tab Waiting for you. The card says which app asks, and what it wants to do. Below it, the exact change, line by line. Here, the API becomes public. You can write a note for the AI. Then choose Refuse, Allow once, or Always allow this kind, for this connection."
        },
        {
            t: 316,
            text: "The app reads your answer, and goes on. Every call of every app is written down. The tab Activity shows when, which app, which tool, on what, the result, and how long it took. Look opens one call, with what the app sent, and the start of the answer. Secrets are hidden here too. You can export it all, as CSV or as JSON. And when the AI gets it wrong?"
        },
        {
            t: 344,
            text: "The tab Undo lists every change an app made to your items. Look shows it in a compare editor, before on the left, and after on the right. If you do not want it, Undo puts it back. Rows are different. They come back from a backup, and that is why deleting rows always waits for a yes. You also keep each connection in hand. The tab Connections lists every app, its door, what it may do, and when it was last used."
        },
        {
            t: 373,
            text: "Give it fewer rights at any time, for example Look only, or pause it, or disconnect it. In Settings, you choose for each kind of step: Ask, Allow, or Never. You can also hide tables and columns from every AI, and set how many calls a minute an app may make."
        },
        {
            t: 391,
            title: "More apps",
            text: "The same address works in many apps. In ChatGPT, you add a custom server in its apps, and sign in. In Lovable and Bolt, you add a connector, and build the front end of your shop while the AI reads your APIs. And for people who only ask about data, there is the data door. It gives an app only rows and APIs, as one API user, so its groups decide what it reaches."
        },
        {
            t: 417,
            title: "Safe by design",
            text: "A word on safety. A token works for one account, at one address. A renew token used twice cuts the connection, because somebody holds a copy. A page of another site cannot call your server. Secrets never leave the server, and keys found in a text are hidden. And on production, AI apps only look."
        },
        {
            t: 440,
            title: "Recap",
            text: "So, to sum up. One address connects Claude, ChatGPT, Cursor, Lovable, Bolt, and any app that speaks MCP. You sign in, and choose what each app may do. Risky steps wait for your yes, and every change to items can be undone. And every call is written down. API Maker. Build faster, spend smarter, deliver better."
        }
    ]
};

export default DETAILS;
