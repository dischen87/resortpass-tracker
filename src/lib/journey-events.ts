const domains = ['chatgpt.com','chat.openai.com','perplexity.ai','claude.ai','gemini.google.com','copilot.microsoft.com'] as const;
export const channels = [...domains, 'unknown'] as const;
export const browserEvents = ['product_viewed','ai_referral_landing','product_selection_restored','availability_checked','price_calculated','request_started','plan_exported','video_started'] as const;
export type Channel = typeof channels[number];

export function referralChannel(search: string, referrer: string): Channel {
  const sources = new URLSearchParams(search).getAll('utm_source');
  // Existing campaign attribution wins. Never emit campaign strings or raw URLs.
  if (sources.length) return sources.length === 1 ? domains.find(d => d === sources[0].toLowerCase()) ?? 'unknown' : 'unknown';
  try {
    const url = new URL(referrer);
    if (url.protocol !== 'https:') return 'unknown';
    return domains.find(d => url.hostname === d || url.hostname.endsWith('.' + d)) ?? 'unknown';
  } catch { return 'unknown'; }
}
