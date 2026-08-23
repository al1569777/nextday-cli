import {
  listNext,
  nextWeekday,
  parseIsoDate,
  resolveWeekday,
  weekdayName,
} from "./weekday.ts";

const USAGE = [
  "usage: nextday <YYYY-MM-DD> --weekday <name> [options]",
  "",
  "options:",
  "  -w, --weekday <name>   target weekday, full name or three letters",
  "  -c, --count <n>        print the next n matches (1-52)",
  "  -i, --inclusive        let the start date itself match",
  "  -j, --json             emit JSON instead of a bare date",
  "  -h, --help             show this message",
].join("\n");

export interface CliOptions {
  date: string;
  weekday: string;
  count: number;
  inclusive: boolean;
  json: boolean;
  help: boolean;
}

export function parseArgs(argv: string[]): CliOptions {
  const options: CliOptions = {
    date: "",
    weekday: "",
    count: 1,
    inclusive: false,
    json: false,
    help: false,
  };
  const positional: string[] = [];
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === "-h" || arg === "--help") {
      options.help = true;
    } else if (arg === "-i" || arg === "--inclusive") {
      options.inclusive = true;
    } else if (arg === "-j" || arg === "--json") {
      options.json = true;
    } else if (arg === "-w" || arg === "--weekday") {
      index += 1;
      options.weekday = argv[index] ?? "";
    } else if (arg === "-c" || arg === "--count") {
      index += 1;
      options.count = Number(argv[index] ?? "");
    } else if (arg.startsWith("-")) {
      throw new Error(`unknown option: ${arg}`);
    } else {
      positional.push(arg);
    }
  }
  if (options.help) {
    return options;
  }
  if (positional.length === 0) {
    throw new Error("missing date argument");
  }
  if (positional.length > 1) {
    throw new Error(`unexpected argument: ${positional[1]}`);
  }
  options.date = positional[0];
  if (options.weekday === "") {
    throw new Error("missing --weekday");
  }
  if (!Number.isInteger(options.count) || options.count < 1) {
    throw new Error("--count must be a positive integer");
  }
  return options;
}

export function run(argv: string[]): number {
  const options = parseArgs(argv);
  if (options.help) {
    process.stdout.write(`${USAGE}\n`);
    return 0;
  }
  parseIsoDate(options.date);
  const wanted = resolveWeekday(options.weekday);
  if (options.count > 1) {
    const dates = listNext(options.date, options.weekday, options.count);
    if (options.json) {
      const payload = { weekday: weekdayName(wanted), dates };
      process.stdout.write(`${JSON.stringify(payload, null, 2)}\n`);
    } else {
      for (const date of dates) {
        process.stdout.write(`${date}\n`);
      }
    }
    return 0;
  }
  const result = nextWeekday(options.date, options.weekday, {
    inclusive: options.inclusive,
  });
  if (options.json) {
    process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
  } else {
    process.stdout.write(`${result.iso}\n`);
  }
  return 0;
}

export function main(argv: string[] = process.argv.slice(2)): number {
  try {
    return run(argv);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    process.stderr.write(`nextday: ${message}\n`);
    return 2;
  }
}

const invoked = process.argv[1] ?? "";
if (invoked.endsWith("cli.ts")) {
  process.exitCode = main();
}
