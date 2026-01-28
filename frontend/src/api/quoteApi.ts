import { KitchenConfig } from '../models/KitchenConfig';

export interface QuoteResponse {
  estimatedPrice: number;
  range: string;
  leadTimeWeeks: number;
}

export async function getQuote(config: KitchenConfig): Promise<QuoteResponse> {
  const response = await fetch('/api/quote', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(config),
  });

  if (!response.ok) {
    throw new Error(`Failed to get quote: ${response.statusText}`);
  }

  return response.json();
}
