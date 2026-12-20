const parts = (version: string) => version.split(".").map(Number)

export function isNewer(version: string, than: string) {
  const a = parts(version)
  const b = parts(than)
  for (let i = 0; i < 3; i++)
    if ((a[i] ?? 0) !== (b[i] ?? 0)) return (a[i] ?? 0) > (b[i] ?? 0)
  return false
}

/** The newest "ext-vX.Y.Z" among GitHub's releases (the repository releases the Android app too), if above `current` */
export function newerRelease(releases: unknown, current: string): string | null {
  const versions = (Array.isArray(releases) ? releases : [])
    .filter((release) => !release?.draft && !release?.prerelease)
    .map((release) => String(release?.tag_name).match(/^ext-v(\d+\.\d+\.\d+)$/)?.[1])
    .filter((version): version is string => Boolean(version))
    .sort((a, b) => (isNewer(a, b) ? -1 : 1))
  return versions[0] && isNewer(versions[0], current) ? versions[0] : null
}
