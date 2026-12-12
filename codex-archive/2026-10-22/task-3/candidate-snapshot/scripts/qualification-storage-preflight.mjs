// Read-only additional guard for the October 18 qualification allocation.
// Does not launch browsers, generate audio, reserve storage or run the release gate.
import { recordingPreflight } from './recording-preflight.mjs';

try {
  const [path, secondsText, channelsText] = process.argv.slice(2);
  if (process.argv.length !== 5 || !path)
    throw new Error(
      'Usage: node scripts/qualification-storage-preflight.mjs <volume> <seconds> <total-channels>'
    );
  const seconds = Number(secondsText);
  const channels = Number(channelsText);
  if (!Number.isSafeInteger(channels) || channels <= 0)
    throw new Error('Total recorded channels must be a positive safe integer.');
  const report = await recordingPreflight(path, {
    seconds,
    channels,
    reserveBytes: 10 * 1024 ** 3,
  });
  console.log(JSON.stringify(report, null, 2));
  if (!report.pass) process.exitCode = 1;
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
