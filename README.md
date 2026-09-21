# nextday-cli

Find the next date that lands on a given weekday, starting from any calendar
date. Small enough to read in one sitting, strict about what it accepts.

```
node --experimental-strip-types src/cli.ts 2024-03-01 --weekday fri
```

```
2024-03-08
```

## How it works

Dates are handled in UTC and never touch the local timezone. The start date is
parsed into a `Date.UTC` value, the weekday index is read with `getUTCDay()`,
and the distance to the target is `(wanted - current + 7) % 7`. A distance of
zero means the start date already matches, so it gets pushed a full week out
unless `--inclusive` is set.

Nothing is stored and nothing is cached: each run is a pure calculation over
the arguments.

## Options

| flag | meaning |
| --- | --- |
| `-w, --weekday <name>` | target weekday, full name or three-letter form |
| `-c, --count <n>` | print the next `n` matches, one per line |
| `-i, --inclusive` | allow the start date to match |
| `-j, --json` | emit JSON instead of a bare date |
| `-h, --help` | usage summary |

Exit codes: `0` on success, `2` on a bad date, an unknown weekday, or a
malformed flag.

## Output

Plain mode prints one ISO date per line:

```
node --experimental-strip-types src/cli.ts 2024-03-01 -w mon -c 3
```

```
2024-03-04
2024-03-11
2024-03-18
```

JSON mode prints the weekday, the offset in days, and the resolved date:

```
node --experimental-strip-types src/cli.ts 2024-03-01 -w fri -j
```

```
{
  "iso": "2024-03-08",
  "weekday": "friday",
  "daysAhead": 7,
  "utcDay": 5
}
```

A weekly DNS record audit that has to land on a Friday is the sort of thing
this was written for; pipe the date into whatever scheduler you already use.

## Project layout

```
src/weekday.ts   date parsing, weekday resolution, next-match math
src/cli.ts       argument parsing, output formatting, exit codes
tests/           node:test suites for both modules
```

## Development and tests

```
git clone https://github.com/al1569777/nextday-cli
cd nextday-cli
node --experimental-strip-types --test tests/*.test.ts
```

There is no build step and no dependency tree. The TypeScript is stripped at
run time, so the files under `src/` are the same ones Node executes.

## Limitations

Weekdays are UTC weekdays. Local-time rollover is the caller's problem, which
keeps output stable across machines and CI runners. `--count` always starts
from the next strict match and ignores `--inclusive`.

Released under the MIT license.
