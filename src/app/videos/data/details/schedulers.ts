// Made by build-work/videos/generate.ts (npm run generate-videos) from the video project : do not edit.
import type { VideoDetails } from '../../videos.types';

const DETAILS: VideoDetails = {
    learn: [
        "A new scheduler, with an interval and a time zone",
        "Cron expressions: six fields, checked as you type",
        "Saved and running: the next runs and the past ones",
        "Run now, pause and stop",
        "A run that takes too long, and its timeout",
        "Once per cluster, and when a server goes away"
    ],
    chapters: [
        {
            t: 0,
            title: "Intro"
        },
        {
            t: 16,
            title: "Jobs, the usual way"
        },
        {
            t: 59,
            title: "A scheduler and its intervals"
        },
        {
            t: 92,
            title: "Cron expressions"
        },
        {
            t: 134,
            title: "The run panel"
        },
        {
            t: 177,
            title: "Run now"
        },
        {
            t: 223,
            title: "Run time"
        },
        {
            t: 250,
            title: "Pause and stop"
        },
        {
            t: 279,
            title: "Timeouts"
        },
        {
            t: 304,
            title: "Once per cluster"
        },
        {
            t: 351,
            title: "Good to know"
        },
        {
            t: 374,
            title: "Built on standards"
        },
        {
            t: 393,
            title: "Recap"
        }
    ],
    tags: [
        "cron jobs",
        "scheduled tasks",
        "job scheduler",
        "cron expression",
        "background jobs",
        "distributed cron",
        "failover"
    ],
    transcript: [
        {
            t: 0,
            title: "Intro",
            text: "A scheduler is code that runs on a clock: every minute, every night, or on weekdays at nine. There is no cron server, no run happens twice, and every run is recorded. In this video, Calm Home makes a low stock alert for its buyers."
        },
        {
            t: 16,
            title: "Jobs, the usual way",
            text: "Background jobs usually bring problems. A crontab sits on one server, and nobody remembers it. The same job runs on two servers, so two emails go out. There is no record of what ran and what failed. And a job dies with its server. With API Maker, a scheduler is a function with intervals. It runs once on the whole cluster. Every run is listed, with its time and its result."
        },
        {
            t: 44,
            text: "And when a server goes away, another server takes over. In this video: a scheduler and its intervals, cron expressions, the run panel, run now, pause and stop, time limits, and one run for the whole cluster."
        },
        {
            t: 60,
            title: "A scheduler and its intervals",
            text: "Open APIs and Logic, then Schedulers. Click Add New. On the left is what it is. On the right is when it runs. The name is low_stock_alert, with a time limit of two minutes, and Active turned on. Add an interval: every minute, on the clock of Kolkata. Each interval has its own time zone. The run panel already counts down to the next run, and lists the next five."
        },
        {
            t: 89,
            text: "What the server runs is what you see."
        },
        {
            t: 93,
            title: "Cron expressions",
            text: "Add a second interval, as a cron expression. Zero, zero, nine, any day, any month, Monday to Friday. The panel checks it while you type, with the rules of the server. Its next runs are Monday at nine o'clock, then Tuesday, and so on. There are six fields. The second comes first, then the minute, the hour, the day of the month, the month, and the day of the week."
        },
        {
            t: 122,
            text: "Names work too, from jan to dec, and from sun to sat. So do presets, like @daily or @weekdays. Five fields, the way crontab.guru writes them, run at second zero."
        },
        {
            t: 135,
            title: "The run panel",
            text: "Now open the Code tab. The job reads the inventory of SQL Server, and keeps the rows at or under their reorder level. It names them from the products in MongoDB, and writes one alert into stock_alerts. It uses the same g as a custom API, in any of the eight languages. Save it. A server picks it up at once. It is Running, on the server video1, with its schedule and its time limit."
        },
        {
            t: 166,
            text: "Open it again. It runs on video1, and counts down to the next minute. The minute comes, and the run is listed, with its time, its interval, and how long it took."
        },
        {
            t: 177,
            title: "Run now",
            text: "You do not need to wait for the clock. The test icon of the row opens the scheduler in API Testing, with its time limit as a header. Send runs it once. It finds fifteen products to order again, in milliseconds. The Logs tab shows the line that g.logger wrote. Now let us see what it wrote. Pick MongoDB, then catalog, then stock_alerts. Pick a query, and ask for the newest row."
        },
        {
            t: 214,
            text: "We get one alert with fifteen products. Each one has its name from MongoDB, and its quantity from SQL Server."
        },
        {
            t: 224,
            title: "Run time",
            text: "After a few runs, the Scheduler List shows how the job is doing, from the numbers of Analytics. You see its average run time, and its runs over the day. A failure shows in red. One click opens the details of its runs: the p95 and the other percentiles, the slowest run, and the runs hour by hour. If a job slows down, you see it here, before anybody waits for its data."
        },
        {
            t: 255,
            title: "Pause and stop",
            text: "You can pause or stop a job without deleting anything. In the dialog, we switch off the interval every minute. Now the next run is Monday at nine. Untick Active, and nothing starts a run. Click Update. Every server stops it at once. It has no server now, so its dot is grey."
        },
        {
            t: 279,
            title: "Timeouts",
            text: "Here is a job that waits on a slow service, with a time limit of one minute. Open its run panel. It is running now, and its seconds count up. At one minute, it is stopped. The run is listed in red, with its error: API did not respond in sixty thousand milliseconds. The next minute starts its own run. So a slow run never holds up the next one."
        },
        {
            t: 305,
            title: "Once per cluster",
            text: "On a cluster, each scheduler runs on one server only. Every five seconds, each server writes in Redis that it is up. From that same list, each server works out the owner of every scheduler, with rendezvous hashing. They agree without talking, and the schedulers are spread evenly. The owner holds a key in Redis for twenty seconds, and renews it while it runs. So a scheduler never runs on two servers at once."
        },
        {
            t: 333,
            text: "Now a server goes away. If it stops cleanly, it gives its keys back, and the others take its schedulers within five seconds. If it crashes, its keys expire, and the others take over within twenty seconds. And only its share moves. The schedulers of the other servers stay where they are."
        },
        {
            t: 352,
            title: "Good to know",
            text: "Good to know. The next run may be on another server. So keep what a run needs in the cache, not in memory. Schedulers are files in Git, and they travel with a pull. A log profile records every run, and its answer too with Log Response. Schedulers of a developer account never run, so developers can work without firing real jobs."
        },
        {
            t: 375,
            title: "Built on standards",
            text: "Every job has a name, intervals with time zones, a time limit, and a record of its runs. What the panel shows is what runs, because the same cron engine reads both. And an AI assistant writes a job like a custom API: one function, with the same g."
        },
        {
            t: 393,
            title: "Recap",
            text: "To sum up. A scheduler is a function with intervals, each with a time zone. Cron expressions are checked while you type. The next runs and the past runs are side by side. You can run now, pause, stop, and set a time limit. And it runs once for the cluster, with failover. API Maker. Build faster, spend smarter, deliver better."
        }
    ]
};

export default DETAILS;
