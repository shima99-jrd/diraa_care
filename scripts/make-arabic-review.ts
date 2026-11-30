// npm run make:arabic-review: writes docs/ARABIC_REVIEW.md from the sources.
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { collectRows, renderMarkdown } from './arabic-strings';

const rows = collectRows();
writeFileSync(join('docs', 'ARABIC_REVIEW.md'), renderMarkdown(rows));
console.log(`wrote docs/ARABIC_REVIEW.md with ${rows.length} Arabic strings`);
