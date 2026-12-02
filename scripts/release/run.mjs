import { randomUUID } from 'node:crypto';
import { appendFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import semanticRelease from 'semantic-release';

const cwd = fileURLToPath(new URL('../../', import.meta.url));
const release = await semanticRelease({ dryRun: true }, { cwd });
const outputFile = process.env.GITHUB_OUTPUT;

if (release && outputFile) {
	const { gitTag, gitHead, notes = '' } = release.nextRelease;
	const delimiter = randomUUID();
	await appendFile(
		outputFile,
		`tag=${gitTag}\nsha=${gitHead}\nnotes<<${delimiter}\n${notes}\n${delimiter}\n`,
	);
}
