# Security policy

## Reporting a vulnerability

**Do not open a public issue, a pull request or a discussion for a security problem.**

Report it in private, in one of two ways:

1. On GitHub: open the **Security** tab of this repository and choose **Report a vulnerability**.
2. By e-mail to [contact@apimaker.dev](mailto:contact@apimaker.dev), with `Security` at the start of the subject.

Please write:

- what the problem is and which page, file or URL it is on;
- the steps to repeat it, or a small proof of concept;
- what an attacker could do with it;
- how you want to be named if we thank you in public, or that you want to stay unnamed.

We read every report and aim to answer within 5 working days. We tell you when we have a fix, and we agree a date with
you before anything is made public.

## What is in scope

- The code of this repository, and the website [apimaker.dev](https://apimaker.dev) built from it.
- The installer script `public/v4/install.sh` and the files of `marketplace/`.
- A secret (token, key, password) that was committed to this repository.

A problem in API Maker itself (the engine or the admin panel) is not a problem of this website, but report it the same
way and we pass it on.

## What is out of scope

- Reports made only of the output of a scanner, without a proof that the problem is real.
- Missing security headers or cookie flags with no way to use the gap.
- Denial of service by volume, and any test that sends a large load to apimaker.dev.
- Social engineering of our staff or customers, and physical attacks.
- Problems of a browser, of a library we use, or of a service in front of the site, which we can not fix. Report those to
  their makers.

## Rules for your tests

- Use your own accounts and data. Do not read, change or keep the data of other people.
- Do not slow down or break the service for other users.
- Stop when you have shown the problem, and tell us at once if you reached data that is not yours.

## Supported versions

Only the current `main` branch and the live website are supported. A fix goes into `main`, and the website is built from it.
