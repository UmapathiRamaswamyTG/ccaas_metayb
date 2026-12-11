// Accept only plain http(s) URLs without embedded credentials.
export const isSafeHttpUrl = (value: string): boolean => {
  try {
    const parsed = new URL(value.trim());

    return (
      ["http:", "https:"].includes(parsed.protocol) &&
      !parsed.username &&
      !parsed.password
    );
  } catch {
    return false;
  }
};
