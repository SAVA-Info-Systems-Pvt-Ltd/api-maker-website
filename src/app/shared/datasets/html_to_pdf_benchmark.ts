// Made by build-work/datasets.ts (npm run generate-datasets) from the data itself : do not edit.
import type { SiteDataset } from '../dataset-ld';

export const HTML_TO_PDF_BENCHMARK: SiteDataset = {
    "id": "html_to_pdf_benchmark",
    "group": "benchmarks",
    "icon": "fa-file-lines",
    "path": "/blog/html-to-pdf-nodejs-without-puppeteer#tools",
    "text": "The same invoice by nine PDF tools on one small core : PDFs a second, memory, the first PDF, the size of the file and of the tool.",
    "name": "HTML to PDF benchmark : bloodpdf, Puppeteer, PDFKit, pdfmake, react-pdf, jsPDF, pdf-lib, WeasyPrint and wkhtmltopdf",
    "aliases": [
        "HTML to PDF benchmark",
        "Node.js PDF library benchmark"
    ],
    "description": "Nine tools which make PDF files made the same invoice, each alone in the same box : one processor core at 28.000000000000004 % and 1 GB of memory, close to a cloud server of $5 a month. 18 rows, two for each tool : an invoice of 8 lines and one of 500 lines. Each row has the PDFs a second, the time of one PDF, the most memory used, the time from the start to the first PDF, and the size of the file and of the tool. The JSON file also has each round, the processor time of one PDF, and the load test of an invoice API made with API Maker and bloodpdf. Published by API Maker, which makes none of the nine tools.",
    "keywords": [
        "HTML to PDF",
        "PDF generation",
        "Node.js",
        "benchmark",
        "bloodpdf",
        "Puppeteer",
        "PDFKit",
        "pdfmake",
        "react-pdf",
        "jsPDF",
        "pdf-lib",
        "WeasyPrint",
        "wkhtmltopdf",
        "invoice"
    ],
    "technique": "3 rounds of 6 s after 3 s of warm-up, the median of the rounds, each tool alone in a Docker container with a limit on its processor and memory",
    "variables": [
        "PDFs per second",
        "Time per PDF",
        "Peak memory",
        "Time to the first PDF",
        "File size",
        "Disk space"
    ],
    "rows": 18,
    "columns": 13,
    "date": "2027-01-02",
    "covers": "2027-01-02",
    "published": "2027-01-02",
    "modified": "2027-01-02",
    "ld": "/blog/html-to-pdf-nodejs-without-puppeteer#dataset",
    "files": [
        {
            "format": "JSON",
            "url": "/json/html_to_pdf_benchmark.json",
            "kb": 12
        },
        {
            "format": "CSV",
            "url": "/json/html_to_pdf_benchmark.csv",
            "kb": 2
        }
    ]
};
