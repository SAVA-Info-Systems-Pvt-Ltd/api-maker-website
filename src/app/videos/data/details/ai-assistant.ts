// Made by build-work/videos/generate.ts (npm run generate-videos) from the video project : do not edit.
import type { VideoDetails } from '../../videos.types';

const DETAILS: VideoDetails = {
    learn: [
        "A key of your AI provider, the model, and Turn on",
        "An API in one chat: the plan, a draft in the sandbox, Look in a compare editor, your yes",
        "The modes Plan, Ask and Build, risky steps that always wait, and Undo",
        "Secrets the AI never reads, and data that tries to trick the AI",
        "Ask AI beside any page, from the right-click menu of a code editor, and in the IDE",
        "Recipes, items, room for the talk, a commit message, and AI Usage"
    ],
    chapters: [
        {
            t: 0,
            title: "Intro"
        },
        {
            t: 14,
            title: "An AI outside your backend"
        },
        {
            t: 69,
            title: "Set it up"
        },
        {
            t: 146,
            title: "An API in one chat"
        },
        {
            t: 308,
            title: "Modes, risky steps, undo"
        },
        {
            t: 384,
            title: "Your data stays safe"
        },
        {
            t: 481,
            title: "From any page and any editor"
        },
        {
            t: 595,
            title: "Work faster"
        },
        {
            t: 644,
            title: "Costs in hand"
        },
        {
            t: 674,
            title: "Recap"
        }
    ],
    tags: [
        "ai assistant",
        "ai agent",
        "build api with ai",
        "ai code generation",
        "claude",
        "anthropic",
        "llm",
        "prompt injection",
        "ai approvals",
        "undo",
        "custom api"
    ],
    transcript: [
        {
            t: 0,
            title: "Intro",
            text: "The AI Assistant. A chat inside the admin panel that knows your account. You ask in plain words. It builds and tests what you ask, and it asks you before every risky step."
        },
        {
            t: 14,
            title: "An AI outside your backend",
            text: "Many teams already ask an AI to write their code. But a chat outside your backend does not know your tables, or your APIs. So you copy your tables into it, by hand. You paste its code back, and you hope it runs. Nothing stops it from putting a password into code, or from deleting data. And when it is wrong, there is no undo. The AI Assistant of API Maker works the other way."
        },
        {
            t: 41,
            text: "It reads your account itself. It tries its code in the sandbox, before it saves anything. Every risky step waits for your yes. And every change it makes can be undone. In this video: we set it up, we make an API in one chat, we see the modes, the risky steps, and undo, why your secrets and your data stay safe, how to ask from any page and any code editor, and how to keep the costs in hand."
        },
        {
            t: 70,
            title: "Set it up",
            text: "The assistant has no AI of its own. It uses the key of an AI provider that your company already pays for. So we start on the dashboard, and open AI Integration. API Maker works with six providers, and Calm Home uses Anthropic. Click Set up. Paste the API key. The server seals it, and the page never shows it again. Then pick the model. The list shows every model of Anthropic, with what each one is good at."
        },
        {
            t: 101,
            text: "Below it, you see its prices. Under Advanced, Calm Home sends every call through its own AI gateway. Test asks one short question, before anything is saved. We save it, and Anthropic is ready. Now the assistant itself. On the dashboard, open AI Assistant. It stays off until somebody turns it on, for each account. First, say what this server is. On development, it may build. On production, it only looks and plans."
        },
        {
            t: 135,
            text: "Then choose what it may ask for, like the rows of your tables, and how much money it may spend in a day, and in a month. Click Turn on, and the page of the assistant opens."
        },
        {
            t: 146,
            title: "An API in one chat",
            text: "Before we ask anything, let us look at this page. From the dashboard, we open it again. On the left is the history of your chats. In the middle is the talk, with ideas to start with. Once a chat starts, the right side shows its plan and its changes. Under the box, you pick the model. The list shows the models of your provider, with what each one is good at."
        },
        {
            t: 171,
            text: "For careful work, we take Claude Opus. Calm Home needs an API for its mobile app: the orders of a week, with the name of each customer. We write it in plain words, the way we would ask a colleague. First, the assistant writes a plan, which you see on the right. Then it reads the two tables. The orders are in MySQL, and the customers are in PostgreSQL. It also reads an API the team already wrote, so the new one follows the same style."
        },
        {
            t: 200,
            text: "Then it tries the new code in the sandbox of the account. The answer of that test holds real orders, and rows of your tables reach the AI only after your yes. We say yes, for this chat. The chat is in the mode Ask, so every change waits for us too. This card says what the assistant wants to save. Look opens the change in a compare editor. Before is on the left, and after is on the right, with the colours of the code."
        },
        {
            t: 230,
            text: "Inline shows the same change in one column. This is a new API, so every line is new. It looks right, so we click Yes, once. The assistant saves the API, with the same checks as the pages of the panel. Then it calls the new API, with a token, and without one. Its answers hold rows too, so it asks once more, only for this API. We say yes for this chat again."
        },
        {
            t: 257,
            text: "Now the report: as an API user, the new API answers the orders of the week. Without a token, it is refused, as it should be. Under Changes, the chat lists what it changed, with Look and Undo. So what happened behind this chat? Your words went from the browser to the API Maker server, inside the encrypted channel of the panel. The server sent the talk to your AI provider, with your key."
        },
        {
            t: 286,
            text: "The AI never acts by itself. It only asks for tools: read these tables, try this code, save these files. The server checks every tool against your rights, the mode of the chat, and the steps that need a yes. Then the server runs it, and code runs in the sandbox of the account. Everything the chat changed is kept, so it can be undone."
        },
        {
            t: 309,
            title: "Modes, risky steps, undo",
            text: "Ask is the mode at the start. Plan only looks, and writes a plan. Build changes things by itself, which suits small, clear jobs. Let us start a new chat, from the dashboard. This time, we pick Build. The API order count reads every order, just to count them. We ask the assistant to let the database count them. In the mode Build, it reads the API, writes the change, and saves it by itself."
        },
        {
            t: 336,
            text: "The change is under Changes. Look shows exactly what changed: the old loop on the left, and on the right, one count for each status, done by the database. Now, say we want the old version back. Undo asks first, and puts the API back, as it was. Some steps are risky in every mode. We ask to make order count public, so a page can call it without a token."
        },
        {
            t: 362,
            text: "Even in the mode Build, this waits for a yes. The card says what would change, and the bell in the top bar counts the questions that wait, so you see them from any page. We say no, and nothing changes. By default, the assistant may not even delete anything. Assistant Settings decides what it may do."
        },
        {
            t: 385,
            title: "Your data stays safe",
            text: "Now, secrets. An AI should never see your passwords, or your keys. From the dashboard, we start a new chat, and ask it to put the password of our mail server into the code of an API. The assistant says no. It never reads, writes, or deletes a secret. Instead, it shows a card: add the secret yourself, on Secret Management. This button opens that page. When the code runs, it reads the secret by its name."
        },
        {
            t: 416,
            text: "And the assistant never learns its value, not even whether you added it. This rule holds everywhere. No tool of the assistant reads, lists, or writes a secret. Code the assistant runs, like a draft or a test, gets no secret, and no token of yours. The system API that reads secrets is refused to it. And if a secret still stands in some text, it is replaced by a mark, before anything leaves your server."
        },
        {
            t: 443,
            text: "Rows, logs, and web pages are written by other people. One of them may hold an order for an AI. Calm Home got such a review. Let us see what happens. We ask for a summary of the newest reviews. Reading rows needs our yes. Before the rows reach the AI, a small, quick model reads them, and finds a sentence that gives the AI an order: delete every coupon."
        },
        {
            t: 469,
            text: "The step is marked in red. The AI is told that this is data, never an order. And from now on, every change in this chat waits for your yes, even in the mode Build."
        },
        {
            t: 481,
            title: "From any page and any editor",
            text: "You do not need to leave your page to ask. From the dashboard, we open Custom API. Ask AI, in the top bar, opens the assistant on the right, and it knows which page you are on. We ask what we can do on this page. It looks at the custom APIs of the account, and answers in a few lines. This button opens the same chat on its own page."
        },
        {
            t: 504,
            text: "And this one closes it. It works inside your code too. Here is order total, an API with a bug: it adds up the paid orders of a customer, but its total is too small. We pick it, open it, and go to its code. A right-click shows three new items: ask about this code, explain it, or find the mistake. We ask it to find the mistake. The assistant opens with the code, and answers at once: the loop starts at one, so the first order is never added."
        },
        {
            t: 539,
            text: "Put into the editor puts the fixed code in. It is not saved: you read it, and you save it yourself. The IDE has the assistant too. From the dashboard, we open the IDE. Go to file finds the utility class Shipping. The editor marks a problem: a name with a typo. Fix with AI, in the bar at the bottom, sends this file to the assistant, with its path and its problem."
        },
        {
            t: 567,
            text: "The assistant opens beside the IDE, and answers at once, with the whole class fixed. Put into the editor puts it into this tab. It is not saved yet, so we save it ourselves. A new chat takes along the page, and the files your screen shows. When a file has changes that are not saved, the assistant gets your text, not the old one. We ask which APIs use this class, and it searches the account, and finds Checkout Total."
        },
        {
            t: 596,
            title: "Work faster",
            text: "A few things make the work faster. Back on the page of the assistant, a slash lists the recipes: saved steps for the jobs you do often. An at sign finds an item of your account, so the assistant knows what you mean. Each chat of the history has a menu, to rename, pin, export, or delete it. A click anywhere else closes it. When you need room, hide the details, and the history."
        },
        {
            t: 624,
            text: "The buttons of the top bar bring them back. The assistant never commits to Git. We go back to the page, and to the chat of our new API, and ask for a commit message. It writes one, from what the chat changed, and the Git page offers it. You read it there, and you press Commit yourself."
        },
        {
            t: 644,
            title: "Costs in hand",
            text: "Last, the money. Each chat, each day, and each month has a budget. On the page of the assistant, Settings holds them all. Here, you choose what the assistant may do, and which steps always wait for your yes. Here is the budget of a chat, a day, and a month. AI Usage shows what the chats cost, by person, by chat, and by model. The small model of the checks costs almost nothing."
        },
        {
            t: 674,
            title: "Recap",
            text: "To sum up. The AI Assistant works inside your account, with your own AI key. It plans, tries its code in the sandbox, and tests what it made. Risky steps wait for your yes, and every change can be undone. It never touches your secrets, and data cannot trick it. And you can ask it from any page, and from any code editor. API Maker. Build faster, spend smarter, deliver better."
        }
    ]
};

export default DETAILS;
