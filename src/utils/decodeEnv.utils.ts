export const decodeEnv = (encodedString: string | undefined): string => {
  if (!encodedString) {
    return '';
  }
  return Buffer.from(encodedString, 'base64').toString('utf-8');
};
