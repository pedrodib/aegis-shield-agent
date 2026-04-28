import { Command, CommandRunner } from 'nest-commander';
// eslint-disable-next-line @typescript-eslint/no-var-requires
const pkg = require('../../package.json');

@Command({
  name: 'version',
  description: 'Print Aegis Shield version',
})
export class VersionCommand extends CommandRunner {
  async run(): Promise<void> {
    process.stdout.write(`aegis-shield v${pkg.version}\n`);
  }
}
