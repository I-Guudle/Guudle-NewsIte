import "server-only";

export async function readAlerts(searchParams: Promise<Record<string, string | string[] | undefined>>) {
  const query = await searchParams;
  const pick = (key: string) => {
    const value = query[key];
    const text = Array.isArray(value) ? value[0] : value;
    return text ? text.slice(0, 200) : undefined;
  };
  return { notice: pick("notice"), error: pick("error") };
}
