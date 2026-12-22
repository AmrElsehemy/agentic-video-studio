// In GitHub Actions, report a script's crash as an error annotation, so a failed job says why
// on the pull request's checks without its log. Outside CI this does nothing.
if (process.env.GITHUB_ACTIONS) {
  const report = (error) => {
    const message = String(error?.stack ?? error).split('\n').slice(0, 4).join(' | ').replace(/%/g, '%25').slice(0, 900);
    console.log(`::error title=${process.argv[1]?.split('/').pop() ?? 'script'} crashed::${message}`);
  };
  process.on('uncaughtException', (error) => { report(error); process.exit(1); });
  process.on('unhandledRejection', (error) => { report(error); process.exit(1); });
}
