import { Injectable } from '@nestjs/common';
import * as semver from 'semver';

export interface ChangelogSection {
  version: string;
  content: string;
}

@Injectable()
export class ChangelogParser {
  /**
   * Extracts sections from a CHANGELOG.md that fall between fromVersion (exclusive)
   * and toVersion (inclusive), walking the semver range.
   */
  extractRange(changelog: string, fromVersion: string, toVersion: string): string {
    const sections = this.parseSections(changelog);

    const relevant = sections.filter(({ version }) => {
      const v = semver.valid(semver.coerce(version));
      if (!v) return false;
      return semver.gt(v, fromVersion) && semver.lte(v, toVersion);
    });

    if (relevant.length === 0) return '';

    return relevant.map((s) => `## ${s.version}\n\n${s.content}`).join('\n\n---\n\n');
  }

  private parseSections(changelog: string): ChangelogSection[] {
    const lines = changelog.split('\n');
    const sections: ChangelogSection[] = [];
    let current: ChangelogSection | null = null;

    const versionHeader = /^##\s+\[?([\d]+\.[\d]+\.[\d]+[^\]]*)\]?/;

    for (const line of lines) {
      const match = line.match(versionHeader);
      if (match) {
        if (current) sections.push(current);
        current = { version: match[1], content: '' };
      } else if (current) {
        current.content += line + '\n';
      }
    }

    if (current) sections.push(current);

    return sections;
  }
}
