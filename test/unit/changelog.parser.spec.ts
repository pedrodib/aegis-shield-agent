import { ChangelogParser } from '../../src/github/changelog.parser';

const SAMPLE_CHANGELOG = `
# Changelog

## [4.17.21] - 2021-02-19

### Fixed
- Fix prototype pollution via zipObjectDeep.

### Breaking Changes
- Removed deprecated API foo.

## [4.17.20] - 2020-10-12

### Fixed
- Fix set prototype pollution regression.

## [4.17.19] - 2020-07-08

### Fixed
- Address CVE-2019-10744.
`;

describe('ChangelogParser', () => {
  let parser: ChangelogParser;

  beforeEach(() => {
    parser = new ChangelogParser();
  });

  it('extracts a single version section between range', () => {
    const result = parser.extractRange(SAMPLE_CHANGELOG, '4.17.20', '4.17.21');
    expect(result).toContain('4.17.21');
    expect(result).not.toContain('4.17.20');
    expect(result).not.toContain('4.17.19');
  });

  it('extracts multiple sections across a wider range', () => {
    const result = parser.extractRange(SAMPLE_CHANGELOG, '4.17.19', '4.17.21');
    expect(result).toContain('4.17.21');
    expect(result).toContain('4.17.20');
    expect(result).not.toContain('4.17.19');
  });

  it('returns empty string when no versions fall in range', () => {
    const result = parser.extractRange(SAMPLE_CHANGELOG, '5.0.0', '6.0.0');
    expect(result).toBe('');
  });

  it('returns empty string for empty changelog', () => {
    const result = parser.extractRange('', '1.0.0', '2.0.0');
    expect(result).toBe('');
  });
});
