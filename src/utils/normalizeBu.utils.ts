export const normalizeBu = (bu: string) =>
  bu.replaceAll(' ', '_').replaceAll('-', '_');
