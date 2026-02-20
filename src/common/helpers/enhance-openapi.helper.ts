/**
 * Enhances the auto-generated OpenAPI spec from nest-scramble:
 * - Adds tags to group operations by module (Brand, Category, Auth, etc.)
 * - Improves operation summaries ("create" → "Create Brand")
 */
export function enhanceOpenApiSpec(spec: any): any {
  const enhanced = JSON.parse(JSON.stringify(spec));
  const tagsSet = new Set<string>();

  for (const [path, methods] of Object.entries(enhanced.paths || {})) {
    const tag = extractTag(path);
    tagsSet.add(tag);

    for (const operation of Object.values(methods as any)) {
      (operation as any).tags = [tag];

      if ((operation as any).summary) {
        (operation as any).summary = humanizeSummary(
          (operation as any).summary,
          tag,
        );
      }
    }
  }

  enhanced.tags = Array.from(tagsSet)
    .sort()
    .map((name) => ({ name }));

  return enhanced;
}

function extractTag(path: string): string {
  // Path format: /v1/brand, /v1/auth/sign-up, /v1/cart/admin/:userId
  const segments = path
    .split('/')
    .filter((s) => s && !s.startsWith(':') && s !== 'v1');

  const moduleName = segments[0] || 'General';

  // Handle multi-segment modules like "dashboard/review"
  if (
    segments.length > 1 &&
    !segments[1].startsWith(':') &&
    !isActionSegment(segments[1])
  ) {
    const sub = segments[1];
    if (!sub.startsWith(':') && !isActionSegment(sub)) {
      return capitalize(moduleName) + ' ' + capitalize(sub);
    }
  }

  return capitalize(moduleName);
}

function isActionSegment(segment: string): boolean {
  const actions = [
    'sign-up',
    'sign-in',
    'reset-password',
    'verify-code',
    'change-password',
    'refresh-token',
    'coupon',
    'admin',
  ];
  return actions.includes(segment);
}

function capitalize(str: string): string {
  return str
    .split('-')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

function humanizeSummary(methodName: string, tag: string): string {
  const singularTag = tag.replace(/s$/, '');
  const mappings: Record<string, string> = {
    create: `Create ${singularTag}`,
    findAll: `Get All ${tag}`,
    findOne: `Get ${singularTag}`,
    update: `Update ${singularTag}`,
    remove: `Delete ${singularTag}`,
    findAllForAdmin: `Get All ${tag} (Admin)`,
    findOneForAdmin: `Get ${singularTag} (Admin)`,
    findOneForUser: `Get ${singularTag}`,
  };

  if (mappings[methodName]) {
    return mappings[methodName];
  }

  // camelCase to Title Case
  const words = methodName.replace(/([A-Z])/g, ' $1').trim();
  return words.charAt(0).toUpperCase() + words.slice(1);
}
