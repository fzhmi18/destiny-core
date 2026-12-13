/** Structured error thrown when a feature requiring an uninstalled optional peer is invoked. */
export class OptionalPeerDependencyError extends Error {
  public readonly code = 'ERR_MISSING_OPTIONAL_PEER' as const;
  public readonly packageName: string;
  public readonly feature: string;

  public constructor(packageName: string, feature: string, cause?: unknown) {
    super(
      `Optional peer dependency "${packageName}" is required for ${feature}. ` +
        `Install it in your project (e.g. "pnpm add ${packageName}").`,
      cause !== undefined ? { cause } : undefined,
    );
    this.name = 'OptionalPeerDependencyError';
    this.packageName = packageName;
    this.feature = feature;
  }
}

export function requireOptionalPeer<T>(
  mod: T | null,
  packageName: string,
  feature: string,
  loadError: unknown,
): T {
  if (mod === null) {
    throw new OptionalPeerDependencyError(packageName, feature, loadError);
  }
  return mod;
}
