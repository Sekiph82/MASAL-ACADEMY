import tr from '../../public/i18n/tr.json'

/** Turkish student text by key, with {name} style values. */
export function t(key: string, values: Record<string, string | number> = {}): string {
  const text = (tr as Record<string, string>)[key] ?? key
  return text.replace(/\{(\w+)\}/g, (m, name) => String(values[name] ?? m))
}
