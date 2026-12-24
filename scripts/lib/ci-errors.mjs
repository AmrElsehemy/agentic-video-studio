// Report a script's crash, and in GitHub Actions as an error annotation too, so a failed job says
// why on the pull request's checks without its log. A script can tolerate known stray rejections
// (e.g. a crashed Chrome tab closing late) that its own error handling already reports.
const tolerated = [];

/** Don't end the process for unhandled rejections that `predicate` matches; warn instead. */
export const tolerateRejection = (predicate) => { tolerated.push(predicate); };

const report = (error) => {
  const text = String(error?.stack ?? error);
  console.error(text);
  if (process.env.GITHUB_ACTIONS) {
    const message = text.split('\n').slice(0, 4).join(' | ').replace(/%/g, '%25').slice(0, 900);
    console.log(`::error title=${process.argv[1]?.split('/').pop() ?? 'script'} crashed::${message}`);
  }
};
process.on('uncaughtException', (error) => { report(error); process.exit(1); });
process.on('unhandledRejection', (error) => {
  if (tolerated.some((predicate) => predicate(error))) {
    console.warn(`⚠ ignored a late browser error: ${String(error?.message ?? error).split('\n')[0]}`);
    return;
  }
  report(error);
  process.exit(1);
});
