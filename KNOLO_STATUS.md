# Knolo challenge: status at 1 January 2027, 17:42 Cairo (15:42 UTC)

## The deadline, precisely

The challenge page says the window ends 2 January 2027 at 00:00 Europe/Rome, which is 1 January 23:00 UTC.
Issue 294, which is the maintainers' own statement, says 1 January 2027 at 23:59 UTC.
The earlier time, 23:00 UTC, is the safe cut-off. That is about seven hours from now.

## Rules read from the original sources

- Repository: HiveForensics-AI/knolo-core, Apache-2.0.
- Submission: a fork plus a pull request that references issue 294, or a public pack repository posted as a comment on issue 294 with the pin and the `knolo receipt verify` and `knolo receipt cite` output.
- The PR must pass CI, change real code, an integration or a pack, and include a test, a smoke script or pasted verification output.
- Typo-only, whitespace-only and README-only changes do not qualify.
- Packs must be Apache-2.0 or a compatible open licence, with README, SHA-256 and stateRoot pin.
- No secrets, credentials, private memory or transcripts in a pack. Never use `--allow-private` for a public submission.
- Judging: usefulness, code quality and tests, documentation, clean pin and locally verifiable receipt, originality.
- Competition: more than 5,400 open pull requests were counted on 1 January 2027. Starter issues 295, 298, 299, 300, 301, 309 and 312 are already closed.

## Chosen approach

Lane 2, an agent host integration with a real smoke test, because it is the smallest unit that can be finished, tested locally and reviewed in one sitting. Lane 3 packs are the most crowded lane in the repository, and Lane 1 code changes need a build of the monorepo first.

## What is ready

- The rules above, read from the challenge page and from issue 294.
- This repository with the published request and the plan.
- The decision to target Lane 2 rather than a pack.

## What remains

- Download and extract the repository. Both attempts exceeded the sandbox command time limit: the tarball is 4 MB and downloaded, but extraction did not finish inside 45 seconds.
- Install the published packages and run the smoke test locally.
- Write the integration config, the smoke script and the documentation.
- Open the pull request against issue 294.

## Honest assessment

The deadline cannot be met with a tested, qualifying contribution from the current run. The remaining run time is under twenty minutes, the repository does not extract within the command limit, and the rules require a test or verification output, which cannot be produced without the code running locally.

Two ways forward, both needing the owner's decision:

1. Continue in a fresh run with a longer command budget, target the 23:00 UTC cut-off, and accept that the work must be finished and tested in one sitting. Possible but tight.
2. Skip the cash prize and do the integration as a normal upstream contribution after the deadline. The pull request still counts as a public contribution and still gets reviewed; it just is not judged for the prize.

## The exact submission action, if it is approved

Fork HiveForensics-AI/knolo-core to zopair, create a branch, commit the integration files, open a pull request whose description states the lane, what changed, and how to run the smoke test, and which references issue 294 in the body. Nothing is submitted without the owner's explicit go-ahead.
