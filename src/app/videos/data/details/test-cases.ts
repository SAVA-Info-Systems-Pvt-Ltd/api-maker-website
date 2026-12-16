// Made by build-work/videos/generate.ts (npm run generate-videos) from the video project : do not edit.
import type { VideoDetails } from '../../videos.types';

const DETAILS: VideoDetails = {
    learn: [
        "The Test Cases page, and a new test case",
        "Mocks of g.sys, written as sentences",
        "Four tests, and a run that finds a bug",
        "Expected next to actual, and the fix",
        "Run all, and the lines that ran",
        "npm run test from a terminal and CI, in every language"
    ],
    chapters: [
        {
            t: 0,
            title: "Intro"
        },
        {
            t: 16,
            title: "Tests, the usual way"
        },
        {
            t: 67,
            title: "The Test Cases page"
        },
        {
            t: 81,
            title: "A test case and its mocks"
        },
        {
            t: 145,
            title: "Four tests"
        },
        {
            t: 180,
            title: "A run that finds a bug"
        },
        {
            t: 217,
            title: "The fix and Run all"
        },
        {
            t: 247,
            title: "The coverage"
        },
        {
            t: 271,
            title: "npm run test"
        },
        {
            t: 299,
            title: "Every language"
        },
        {
            t: 321,
            title: "Built on standards"
        },
        {
            t: 344,
            title: "Recap"
        }
    ],
    tags: [
        "unit testing API",
        "mocking",
        "code coverage",
        "test cases",
        "TDD backend",
        "CI testing",
        "npm run test"
    ],
    transcript: [
        {
            t: 0,
            title: "Intro",
            text: "A custom API that works today can break tomorrow, because of one character. In this video, Cart Quote gets four tests, with mocks in place of a database. One run finds a real bug. And the coverage shows every line the tests ran."
        },
        {
            t: 17,
            title: "Tests, the usual way",
            text: "Testing a backend usually takes a lot of setup. You need a test database, with fixtures to keep up to date. You need a mocking library for each framework. You set up a runner in CI. And you need a coverage tool for each language. With API Maker, tests run on the server, in the sandbox of the account, with the same g as the code. Any call of g dot sys can be mocked, from a dialog or in the code."
        },
        {
            t: 45,
            text: "One button, or npm run test, runs them. And every run tells which lines ran, in eight languages. In this video: the Test Cases page, a test case and its mocks, four tests, a run that finds a bug, the fix and Run all, the coverage, the same run in a terminal, and tests in every language."
        },
        {
            t: 69,
            title: "The Test Cases page",
            text: "Test Cases is on the dashboard. On the left, you see every test case of the account. In the middle, the code of one. On the right, the run. There are none yet."
        },
        {
            t: 82,
            title: "A test case and its mocks",
            text: "Click New. Name the test case Cart Quote. Pick its kind, a custom API, and pick the custom API, Cart Quote. It gives the price of a cart at checkout. Cart Quote reads the prices of products from MongoDB, and coupons from MariaDB. A test should not depend on that data. The Mocks tab starts with the calls that tests fake most often. A blank mock reads like a sentence."
        },
        {
            t: 111,
            text: "When the test calls db dot query, and only when its query is for the collection products, answer with these three products. The same mock, written as code, is right below. Here is a second one. db dot query again, this time for the coupons, answered with WELCOME5, five percent. Save it. Now the test case has its code. It is TypeScript by default, or any language of the picker."
        },
        {
            t: 141,
            text: "Its two mocks sit next to the button that opens them."
        },
        {
            t: 149,
            title: "Four tests",
            text: "Here are four tests. runCustomApi runs the code of Cart Quote inside the test, and its calls of g dot sys meet the mocks. A cart of exactly one hundred and fifty ships for free. A small cart pays for shipping. WELCOME5 takes five percent off, and g dot sys dot test dot calls says the mocks answered twice. The last test brings its own mock. No coupon is found, so the API must refuse."
        },
        {
            t: 178,
            text: "Save it."
        },
        {
            t: 181,
            title: "A run that finds a bug",
            text: "Click Run. Three tests pass, and one fails: a cart of one hundred and fifty ships for free. You see what came, next to what was expected. Shipping is nine point nine, and the total is one hundred and fifty nine point nine. The rule in Cart Quote says that shipping is free when the subtotal is more than one hundred and fifty. But the promise was: from one hundred and fifty."
        },
        {
            t: 208,
            text: "A customer found this bug. Here, a test found it first, in a few milliseconds, without a database."
        },
        {
            t: 218,
            title: "The fix and Run all",
            text: "Open the code of Cart Quote. Click Test API, then Code. Go to line twenty two. Change it to greater or equal. Save it. Open the menu, then Test Cases. The test case is still red, from the last run. Run all runs every test case of the account. Now four of four pass."
        },
        {
            t: 247,
            title: "The coverage",
            text: "Here is the coverage of the run. Every line ran, in two files: Cart Quote, and its test case. Every line of Cart Quote ran. The four tests reach every branch, the coupon and the shipping rule. A line that no test reaches is red. Back in the list, the test case shows its result and its coverage, above its code."
        },
        {
            t: 271,
            title: "npm run test",
            text: "On a laptop, the folder of the local client runs the same tests, with npm run test. The tests run on the server, and every step prints as it happens, with the coverage of each file. The exit code is zero when everything passed, one when a test failed, and two when the run did not finish. A CI job needs nothing more. And coverage slash lcov dot info marks the lines in VS Code and WebStorm."
        },
        {
            t: 300,
            title: "Every language",
            text: "You can write a test case in TypeScript, Python, PHP, C sharp, Go, Rust, Java, or Kotlin. Each one names tests the way its own test tools do. A test in one language can run a custom API written in another, and the mocks answer it there too. And every language counts its own lines."
        },
        {
            t: 321,
            title: "Built on standards",
            text: "Test cases are files in Git, next to the code they test. So a person or an AI assistant writes them like any other file. A mock is a plain value that anyone can read, or a function of the test. It can make a call fail, or answer only a few calls. And the same command runs on a laptop and in CI."
        },
        {
            t: 345,
            title: "Recap",
            text: "To sum up. Tests run on the server, with the same g as the code. Every call of g dot sys can be mocked. A run shows what was expected, next to what came. Coverage marks every line that ran. And npm run test runs them from a terminal, and in CI. API Maker. Build faster, spend smarter, deliver better."
        }
    ]
};

export default DETAILS;
