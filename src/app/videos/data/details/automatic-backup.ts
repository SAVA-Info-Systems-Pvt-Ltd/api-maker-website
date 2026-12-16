// Made by build-work/videos/generate.ts (npm run generate-videos) from the video project : do not edit.
import type { VideoDetails } from '../../videos.types';

const DETAILS: VideoDetails = {
    learn: [
        "A storage of S3: the store, the bucket, the keys, and the check a backup relies on",
        "A plan: the database, a schedule in its time zone, the folder, grandfather-father-son retention",
        "Encryption, gently, and an address told when a backup fails",
        "Back up now, the log and the details of a run",
        "A plan for every engine, and one backup per moment across servers",
        "The bucket browsed, and a restore compared with the database of now, table by table"
    ],
    chapters: [
        {
            t: 0,
            title: "Intro"
        },
        {
            t: 11,
            title: "Backups by script"
        },
        {
            t: 53,
            title: "A storage of S3"
        },
        {
            t: 118,
            title: "A plan"
        },
        {
            t: 199,
            title: "A backup and its log"
        },
        {
            t: 222,
            title: "Every engine"
        },
        {
            t: 270,
            title: "The bucket"
        },
        {
            t: 297,
            title: "A restore, table by table"
        },
        {
            t: 350,
            title: "Good habits"
        },
        {
            t: 368,
            title: "Recap"
        }
    ],
    tags: [
        "database backup",
        "automatic backup",
        "backup to s3",
        "s3 backup",
        "scheduled backup",
        "mongodb backup",
        "postgresql backup",
        "mysql backup",
        "restore database",
        "encrypted backup",
        "cloudflare r2",
        "backblaze b2",
        "retention policy",
        "disaster recovery"
    ],
    transcript: [
        {
            t: 0,
            title: "Intro",
            text: "Here is Automatic Backup. Your databases are backed up on schedules, into an S3 bucket. The backups are encrypted, kept by your rules, and brought back table by table."
        },
        {
            t: 11,
            title: "Backups by script",
            text: "Backups are usually a cron job and a script on one server. The cloud keys are pasted into it. Old files are removed by another script, or never. And nobody ever tried a restore. With API Maker, you make a plan for each database, on the schedule you want. It is made by the own program of the database, and encrypted before it leaves. Old backups are removed by your rules."
        },
        {
            t: 38,
            text: "And a restore is compared with the database of now, table by table. In this video: an S3 storage, checked, a plan, a backup and its log, a plan for every engine, the bucket, browsed, and a restore, table by table."
        },
        {
            t: 53,
            title: "A storage of S3",
            text: "On the dashboard, under Operations, open Automatic Backup. It has three tabs: the storages, the plans, and the log. There is no storage yet. Click New storage. Pick the store: Amazon S3, Cloudflare R2, Backblaze B2, Wasabi, DigitalOcean Spaces, Akamai, Scaleway, Google Cloud Storage, MinIO, or any other store that speaks S3, like the one of Calm Home. Give a name, the address of the store, the bucket, and a folder for the backups."
        },
        {
            t: 101,
            text: "Then give the keys. The secret key is sealed on the server as soon as it is saved, and never shown again. Check lists the bucket, writes a small file, reads it, and removes it, just as a backup does. All four work. Save it."
        },
        {
            t: 122,
            title: "A plan",
            text: "Open Plans, and click New plan. Name it Catalog every night. For what, pick mongodb, one database, and catalog. The form of the file and its options are the same as in Import and Export. For when, you can pick every few hours, every day, some days of the week, once a month, or a cron expression. Pick every day, at two in the morning, in its time zone. The dialog says the schedule in words, and shows its next five times."
        },
        {
            t: 154,
            text: "Next, where, and for how long. Pick the store of Calm Home. Each instance and each plan gets its own folder. Grandfather father son keeps the seven newest backups, one a day for a week, one a week for a month, and one a month for a year. That is a year in about twenty five files. The newest one always stays. Next, security and alerts. Encrypt means the archive is encrypted on the server before it leaves, with the password of the plan, sealed on the server."
        },
        {
            t: 186,
            text: "Gently is on by default, so the backup takes the smallest share of the server. And you can give an address to tell when a backup fails. Slack, Teams, or Discord can take it. Save it."
        },
        {
            t: 201,
            title: "A backup and its log",
            text: "The plan waits for its time. Back up now runs it at once. The dump is encrypted, and sent into the bucket in parts. The log shows the backup, its size, and how long it took. Its details show the dump, the upload, and the old backups removed, with its key in the bucket, and its SHA-256."
        },
        {
            t: 225,
            title: "Every engine",
            text: "Here is a plan for every engine. MongoDB every night, PostgreSQL every six hours, the orders of MySQL, MariaDB on Sundays, SQL Server, and Oracle once a month. Each one is backed up by the own program of the database. The log keeps every backup, every restore, and every missed time. Every server looks at the plans every twenty seconds. The first server that takes a time runs it. So there is one backup per time, however many servers there are."
        },
        {
            t: 258,
            text: "If no server was there for a time, it is noted as missed, not run late. And the archive never sits in memory. It goes from the disk to the bucket, piece by piece."
        },
        {
            t: 274,
            title: "The bucket",
            text: "Open Storages, and browse. You see the bucket as it is. There is a folder for each instance, and a folder for each plan. Inside, each backup is an encrypted archive. Its details come from the description saved beside it: the plan, the database, the program, the SHA-256, and each collection with its documents."
        },
        {
            t: 297,
            title: "A restore, table by table",
            text: "Now a restore. Last night, catalog was backed up. This morning, three reviews were deleted by mistake. Here are its backups, newest first. Click Restore, and pick where it goes. It can go into its own database, or into a new one, to look at the backup without touching anything. Click Bring it back. The backup comes from the bucket, it is decrypted, and its SHA-256 is checked. Then it is compared with the database of now."
        },
        {
            t: 331,
            text: "reviews changed, and the others are the same. Pick nothing, then Replace for reviews. What reviews holds now will go, and the name of the database confirms it. Click Restore. It is counted after, and reviews is ok. The log keeps who restored what."
        },
        {
            t: 351,
            title: "Good habits",
            text: "Encrypt the plans whose data leaves your network, and keep their passwords somewhere else. Give the keys of a storage the smallest rights: list the bucket, then write, read, and remove in its folder. And try a restore now and then, into a new database. It touches nothing."
        },
        {
            t: 369,
            title: "Recap",
            text: "To sum up. S3 storages are checked before they are used. Plans have a schedule, a time zone, and rules for how long to keep backups. Backups are encrypted, gentle, and send an alert when one fails. Every engine is covered, and every backup is in the log. And a restore is compared, table by table. API Maker. Build faster, spend smarter, deliver better."
        }
    ]
};

export default DETAILS;
