import { useEffect, useRef, useState } from 'react';
import { KitchenForm } from './components/KitchenForm';
import { QuotePanel } from './components/QuotePanel';
import { CabinetScene } from './scene/CabinetScene';
import { KitchenConfig } from './models/KitchenConfig';
import { getQuote, QuoteResponse } from './api/quoteApi';
import './App.css';

function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<CabinetScene | null>(null);
  const [currentConfig, setCurrentConfig] = useState<KitchenConfig | null>(null);
  const [quote, setQuote] = useState<QuoteResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (canvasRef.current && !sceneRef.current) {
      sceneRef.current = new CabinetScene(canvasRef.current);
      
      // Initialize with default config so cabinets are visible immediately
      const defaultConfig: KitchenConfig = {
        room: { width: 3600, depth: 3000 },
        run: { wall: 'north', length: 3200 },
        cabinets: [
          { type: 'base', width: 600 },
          { type: 'base', width: 900 },
          { type: 'sink', width: 600 },
        ],
        style: { finish: 'white_matte', benchtop: 'laminate', handle: 'bar', wallColor: 'white' },
      };
      sceneRef.current.updateKitchen(defaultConfig);
      setCurrentConfig(defaultConfig);
    }

    return () => {
      if (sceneRef.current) {
        sceneRef.current.dispose();
        sceneRef.current = null;
      }
    };
  }, []);

  /**
   * Called when user clicks "Update Preview" button.
   * This draws the 3D preview immediately based on the config.
   * The quote is NOT calculated here - that happens separately.
   */
  const handleConfigSubmit = (config: KitchenConfig) => {
    setCurrentConfig(config); // Store config for later quote calculation
    if (sceneRef.current) {
      // Draw 3D preview NOW - uses cabinet dimensions from config
      sceneRef.current.updateKitchen(config);
    }
  };

  /**
   * Called when user clicks "Get Rough Quote" button.
   * This sends the SAME config to backend for pricing.
   * The 3D preview does NOT change - it was already drawn.
   */
  const handleGetQuote = async () => {
    if (!currentConfig) {
      setError('Please configure the kitchen first');
      return;
    }

    setLoading(true);
    setError(null);
    
    try {
      // Send the SAME config that was used for drawing
      // Backend calculates price based on cabinet widths and types
      const quoteData = await getQuote(currentConfig);
      setQuote(quoteData); // Display quote - 3D preview stays the same
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to get quote');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: 'flex', height: '100vh', fontFamily: 'Arial, sans-serif' }}>
      <div style={{ width: '400px', overflowY: 'auto', borderRight: '1px solid #ddd' }}>
        <KitchenForm onSubmit={handleConfigSubmit} />
        <QuotePanel
          quote={quote}
          loading={loading}
          error={error}
          onGetQuote={handleGetQuote}
        />
      </div>
      <div style={{ flex: 1, position: 'relative' }}>
        <canvas
          ref={canvasRef}
          style={{ width: '100%', height: '100%', display: 'block' }}
        />
      </div>
    </div>
  );
}

export default App;
