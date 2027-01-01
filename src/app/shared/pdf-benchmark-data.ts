// Written by the benchmark run of the post /blog/html-to-pdf-nodejs-without-puppeteer, 2 January 2027 : never type a number here.
// Nine PDF tools and the invoice API of API Maker, in one box of 1 core at 28 % and 1 GB. Every number is the median of the rounds ; the memory of the API is the highest of them.
export const PDF_BENCHMARK = {
    "date": "2027-01-02",
    "rounds": 3,
    "secondsPerRound": 6,
    "warmupSeconds": 3,
    "coldStarts": 9,
    "box": {
        "cores": 1,
        "cap": 0.28,
        "memoryGb": 1,
        "swapMb": 512,
        "machine": "Apple M4, Docker on OrbStack",
        "os": "Debian 12, Linux 6.15, arm64",
        "node": "24.24.0",
        "nanodeScore": 1063,
        "machineScore": 3690
    },
    "apiMaker": "4.8.2",
    "redis": "7.0.15",
    "tools": [
        {
            "id": "bloodpdf",
            "name": "bloodpdf",
            "version": "1.8.2",
            "input": "HTML and CSS",
            "engine": "WebAssembly in Node.js",
            "license": "MIT",
            "diskMb": 2,
            "perSecond": 378.3,
            "msEach": 2.6,
            "cpuMsEach": 0.74,
            "cpuWithLimit": 1.06,
            "memoryMb": 124,
            "coldMs": 510,
            "fileKb": 18.6,
            "pages": 1,
            "longPerSecond": 55.12,
            "longMsEach": 18,
            "longMemoryMb": 80,
            "longFileKb": 43,
            "longPages": 17,
            "rounds": [
                372.5,
                384.5,
                378.3
            ],
            "longRounds": [
                55.47,
                55.12,
                46.5
            ]
        },
        {
            "id": "jspdf",
            "name": "jsPDF",
            "version": "4.2.1",
            "input": "Drawing calls",
            "engine": "JavaScript",
            "license": "MIT",
            "diskMb": 57,
            "perSecond": 34.6,
            "msEach": 28.9,
            "cpuMsEach": 8.11,
            "cpuWithLimit": 1.02,
            "memoryMb": 114,
            "coldMs": 326,
            "fileKb": 38,
            "pages": 1,
            "longPerSecond": 9.66,
            "longMsEach": 104,
            "longMemoryMb": 113,
            "longFileKb": 64.9,
            "longPages": 16,
            "rounds": [
                34.8,
                30.6,
                34.6
            ],
            "longRounds": [
                9.66,
                9.98,
                9
            ]
        },
        {
            "id": "react-pdf",
            "name": "react-pdf",
            "version": "4.9.2",
            "input": "React code",
            "engine": "JavaScript",
            "license": "MIT",
            "diskMb": 25,
            "perSecond": 23.8,
            "msEach": 42,
            "cpuMsEach": 11.78,
            "cpuWithLimit": 1.07,
            "memoryMb": 212,
            "coldMs": 907,
            "fileKb": 17.9,
            "pages": 1,
            "longPerSecond": 0.4,
            "longMsEach": 2500,
            "longMemoryMb": 255,
            "longFileKb": 70.5,
            "longPages": 17,
            "rounds": [
                24.4,
                22.8,
                23.8
            ],
            "longRounds": [
                0.41,
                0.4,
                0.37
            ]
        },
        {
            "id": "pdfkit",
            "name": "PDFKit",
            "version": "0.22.0",
            "input": "Drawing calls",
            "engine": "JavaScript",
            "license": "MIT",
            "diskMb": 16,
            "perSecond": 18.1,
            "msEach": 55.1,
            "cpuMsEach": 15.51,
            "cpuWithLimit": 1.07,
            "memoryMb": 100,
            "coldMs": 400,
            "fileKb": 16.6,
            "pages": 1,
            "longPerSecond": 11.16,
            "longMsEach": 90,
            "longMemoryMb": 99,
            "longFileKb": 46.3,
            "longPages": 16,
            "rounds": [
                18.2,
                18.1,
                17.8
            ],
            "longRounds": [
                11.16,
                11.32,
                8.69
            ]
        },
        {
            "id": "chromium",
            "name": "Puppeteer",
            "version": "26.3.0, Chromium 156",
            "input": "HTML and CSS",
            "engine": "A whole browser",
            "license": "Apache-2.0, BSD-3-Clause",
            "diskMb": 679,
            "perSecond": 16.5,
            "msEach": 60.7,
            "cpuMsEach": 17.05,
            "cpuWithLimit": 1.23,
            "memoryMb": 512,
            "coldMs": 1533,
            "fileKb": 43.4,
            "pages": 1,
            "longPerSecond": 2.29,
            "longMsEach": 437,
            "longMemoryMb": 725,
            "longFileKb": 731.8,
            "longPages": 17,
            "rounds": [
                16.8,
                15.9,
                16.5
            ],
            "longRounds": [
                2.33,
                2.29,
                2.29
            ]
        },
        {
            "id": "pdfmake",
            "name": "pdfmake",
            "version": "0.3.17",
            "input": "JSON",
            "engine": "JavaScript",
            "license": "MIT",
            "diskMb": 24,
            "perSecond": 15.3,
            "msEach": 65.3,
            "cpuMsEach": 18.29,
            "cpuWithLimit": 0.95,
            "memoryMb": 98,
            "coldMs": 487,
            "fileKb": 17.5,
            "pages": 1,
            "longPerSecond": 4.27,
            "longMsEach": 234,
            "longMemoryMb": 118,
            "longFileKb": 63.6,
            "longPages": 12,
            "rounds": [
                16.1,
                15.3,
                15.2
            ],
            "longRounds": [
                4.2,
                4.62,
                4.27
            ]
        },
        {
            "id": "pdf-lib",
            "name": "pdf-lib",
            "version": "1.17.1",
            "input": "Drawing calls",
            "engine": "JavaScript",
            "license": "MIT",
            "diskMb": 29,
            "perSecond": 14.3,
            "msEach": 69.9,
            "cpuMsEach": 19.68,
            "cpuWithLimit": 1.06,
            "memoryMb": 100,
            "coldMs": 876,
            "fileKb": 16,
            "pages": 1,
            "longPerSecond": 1.83,
            "longMsEach": 546,
            "longMemoryMb": 137,
            "longFileKb": 73.2,
            "longPages": 16,
            "rounds": [
                14.6,
                14.3,
                14.2
            ],
            "longRounds": [
                1.83,
                1.88,
                1.66
            ]
        },
        {
            "id": "weasyprint",
            "name": "WeasyPrint",
            "version": "70.0",
            "input": "HTML and CSS",
            "engine": "Python",
            "license": "BSD-3-Clause",
            "diskMb": 145,
            "perSecond": 9.8,
            "msEach": 102,
            "cpuMsEach": 28.8,
            "cpuWithLimit": 1.02,
            "memoryMb": 138,
            "coldMs": 606,
            "fileKb": 11.8,
            "pages": 1,
            "longPerSecond": 0.44,
            "longMsEach": 2273,
            "longMemoryMb": 118,
            "longFileKb": 51.4,
            "longPages": 17,
            "rounds": [
                10.1,
                9.8,
                9.8
            ],
            "longRounds": [
                0.45,
                0.44,
                0.44
            ]
        },
        {
            "id": "wkhtmltopdf",
            "name": "wkhtmltopdf",
            "version": "0.12.6",
            "input": "HTML and CSS",
            "engine": "An old browser engine",
            "license": "LGPL-3.0",
            "diskMb": 312,
            "perSecond": 8.7,
            "msEach": 115.2,
            "cpuMsEach": 32.28,
            "cpuWithLimit": 1.01,
            "memoryMb": 137,
            "coldMs": 199,
            "fileKb": 18.1,
            "pages": 1,
            "longPerSecond": 4.43,
            "longMsEach": 226,
            "longMemoryMb": 148,
            "longFileKb": 66.3,
            "longPages": 13,
            "rounds": [
                8.7,
                8.7,
                9
            ],
            "longRounds": [
                4.43,
                4.43,
                4.26
            ]
        }
    ],
    "api": {
        "restMb": 120,
        "afterMb": 206,
        "restProcesses": "48:node /usr/local/bin/api-maker;45:node --ACCESS_TOKEN=local-probe-token;11:node ;7:redis-server",
        "afterProcesses": "209:node /tmp/api-maker/runners/node/runner.js;48:node /usr/local/bin/api-maker;47:node --ACCESS_TOKEN=local-probe-token;7:redis-server",
        "loads": [
            {
                "lines": 8,
                "connections": 1,
                "perSecond": 292.3,
                "meanMs": 2.9,
                "p50Ms": 1,
                "p99Ms": 9,
                "memoryMb": 232,
                "failed": 0,
                "answers": 4825,
                "rounds": [
                    216.5,
                    292.3,
                    295.3
                ]
            },
            {
                "lines": 8,
                "connections": 10,
                "perSecond": 289.2,
                "meanMs": 34,
                "p50Ms": 31,
                "p99Ms": 61,
                "memoryMb": 232,
                "failed": 0,
                "answers": 4669,
                "rounds": [
                    193.2,
                    289.2,
                    295.8
                ]
            },
            {
                "lines": 8,
                "connections": 50,
                "perSecond": 294.8,
                "meanMs": 166.9,
                "p50Ms": 166,
                "p99Ms": 218,
                "memoryMb": 235,
                "failed": 0,
                "answers": 4895,
                "rounds": [
                    222.2,
                    294.8,
                    298.8
                ]
            },
            {
                "lines": 500,
                "connections": 10,
                "perSecond": 41,
                "meanMs": 239.2,
                "p50Ms": 239,
                "p99Ms": 277,
                "memoryMb": 207,
                "failed": 0,
                "answers": 715,
                "rounds": [
                    36.5,
                    41,
                    41.7
                ]
            }
        ]
    }
};
