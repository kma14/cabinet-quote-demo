import { QuoteResponse } from '../api/quoteApi';

interface QuotePanelProps {
  quote: QuoteResponse | null;
  loading: boolean;
  error: string | null;
  onGetQuote: () => void;
}

export function QuotePanel({ quote, loading, error, onGetQuote }: QuotePanelProps) {
  return (
    <div style={{ padding: '20px', maxWidth: '400px', border: '1px solid #ddd', borderRadius: '4px', margin: '20px' }}>
      <h2>Rough Quote</h2>
      
      {error && (
        <div style={{ color: 'red', marginBottom: '10px' }}>
          Error: {error}
        </div>
      )}
      
      {quote ? (
        <div>
          <div style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '10px' }}>
            ${quote.estimatedPrice.toLocaleString()}
          </div>
          <div style={{ color: '#666', marginBottom: '5px' }}>
            Range: {quote.range}
          </div>
          <div style={{ color: '#666', marginBottom: '15px' }}>
            Lead Time: {quote.leadTimeWeeks} weeks
          </div>
          <button
            onClick={onGetQuote}
            disabled={loading}
            style={{
              width: '100%',
              padding: '10px',
              backgroundColor: '#28a745',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: loading ? 'not-allowed' : 'pointer',
              fontSize: '16px',
            }}
          >
            {loading ? 'Calculating...' : 'Get Rough Quote'}
          </button>
        </div>
      ) : (
        <button
          onClick={onGetQuote}
          disabled={loading}
          style={{
            width: '100%',
            padding: '10px',
            backgroundColor: '#28a745',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: loading ? 'not-allowed' : 'pointer',
            fontSize: '16px',
          }}
        >
          {loading ? 'Calculating...' : 'Get Rough Quote'}
        </button>
      )}
    </div>
  );
}
