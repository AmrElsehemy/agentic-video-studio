// Turn the video critic's and the render check's blocking findings into GitHub Actions error
// annotations, so they show on the pull request's checks without opening the job log.
// Usage (in CI, after a failed render): node scripts/ci-annotate.mjs <episode-id> [...]
import fs from 'node:fs';
import {repoRoot as root, resolveEpisodeId} from './catalog.mjs';
import {episodeOutPath} from './lib/out.mjs';

const clean = (text) => String(text).replace(/\r?\n/g, ' ').replace(/%/g, '%25');
const read = (file) => (fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : undefined);

for (const id of process.argv.slice(2).map((arg) => resolveEpisodeId(arg))) {
  const review = read(episodeOutPath(root, id, `${id}-video-review.json`));
  for (const issue of review?.issues ?? []) {
    if (issue.severity === 'blocking') console.log(`::error title=${id} video critic::${clean(`${issue.where} [${issue.check}]: ${issue.message}`)}`);
  }
  const check = read(episodeOutPath(root, id, `${id}-render-check.json`));
  for (const jump of check?.jumps ?? []) console.log(`::error title=${id} render check::${clean(`${jump.kind} at frames ${(jump.frames ?? []).join('→')}: change ${Number(jump.difference).toFixed(2)} against ${Number(jump.around).toFixed(2)} around it`)}`);
  if (check?.determinism?.unstable?.length) console.log(`::error title=${id} render check::${clean(`frames ${check.determinism.unstable.join(', ')} render differently depending on what was rendered before them`)}`);
}
