export const SEASON = 2026;

export const COUNTRY_NAMES_TR: Record<string, string> = {
  Argentina: 'Arjantin',
  Australia: 'Avustralya',
  Austria: 'Avusturya',
  Belgium: 'Belçika',
  Brazil: 'Brezilya',
  Bulgaria: 'Bulgaristan',
  Canada: 'Kanada',
  China: 'Çin',
  Denmark: 'Danimarka',
  Estonia: 'Estonya',
  Finland: 'Finlandiya',
  France: 'Fransa',
  Germany: 'Almanya',
  Italy: 'İtalya',
  Japan: 'Japonya',
  Mexico: 'Meksika',
  Monaco: 'Monako',
  Netherlands: 'Hollanda',
  'New Zealand': 'Yeni Zelanda',
  Spain: 'İspanya',
  Sweden: 'İsveç',
  Switzerland: 'İsviçre',
  Thailand: 'Tayland',
  UK: 'Birleşik Krallık',
  'United Kingdom': 'Birleşik Krallık',
  USA: 'Amerika Birleşik Devletleri',
  'United States': 'Amerika Birleşik Devletleri',
  'United States of America': 'Amerika Birleşik Devletleri',
};

export const COUNTRY_FLAG_CODES: Record<string, string> = {
  Australia: 'au',
  Austria: 'at',
  Azerbaijan: 'az',
  Bahrain: 'bh',
  Belgium: 'be',
  Brazil: 'br',
  Canada: 'ca',
  China: 'cn',
  Hungary: 'hu',
  Italy: 'it',
  Japan: 'jp',
  Malaysia: 'my',
  Mexico: 'mx',
  Monaco: 'mc',
  Netherlands: 'nl',
  Qatar: 'qa',
  'Saudi Arabia': 'sa',
  Singapore: 'sg',
  Spain: 'es',
  UK: 'gb',
  'United Arab Emirates': 'ae',
  'United Kingdom': 'gb',
  USA: 'us',
  'United States': 'us',
  'United States of America': 'us',
};

export const SESSION_LABELS: Record<string, string> = {
  practice_1: 'Antrenman 1',
  practice_2: 'Antrenman 2',
  practice_3: 'Antrenman 3',
  sprint_qualifying: 'Sprint Sıralama',
  sprint: 'Sprint',
  qualifying: 'Sıralama',
  race: 'Yarış',
};

export function translateCountry(country?: string): string {
  if (!country) return '';
  return COUNTRY_NAMES_TR[country] || country;
}

export function getCountryFlagUrl(country?: string): string | null {
  if (!country) return null;
  const code = COUNTRY_FLAG_CODES[country];
  return code ? `https://flagcdn.com/w80/${code}.png` : null;
}

export function getSessionLabel(sessionType: string): string {
  return SESSION_LABELS[sessionType] || sessionType;
}

export function formatDate(
  value?: string,
  options: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short' },
): string {
  if (!value) return 'Tarih açıklanmadı';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat('tr-TR', options).format(date);
}

export function formatRound(round: number | string): string {
  return String(round).padStart(2, '0');
}

export function formatPosition(position?: number): string {
  return typeof position === 'number' ? String(position).padStart(2, '0') : '—';
}

export function formatResultDetail(result: { time?: string; status?: string; gap?: string }): string {
  if (result.time) return result.time;
  if (result.status && result.status !== 'Finished') return result.status;
  if (result.gap) return result.gap;
  return result.status || '—';
}

export function normalizeTr(value?: string): string {
  return (value || '').replace(/\s+/g, '').toLocaleLowerCase('tr-TR');
}
