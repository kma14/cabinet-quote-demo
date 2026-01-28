import { useState } from 'react';
import { KitchenConfig, Cabinet } from '../models/KitchenConfig';

interface KitchenFormProps {
  onSubmit: (config: KitchenConfig) => void;
}

export function KitchenForm({ onSubmit }: KitchenFormProps) {
  const [runLength, setRunLength] = useState(3200);
  const [cabinetSequence, setCabinetSequence] = useState<Cabinet[]>([
    { type: 'base', width: 600 },
    { type: 'base', width: 900 },
    { type: 'sink', width: 600 },
  ]);
  const [finish, setFinish] = useState('white_matte');
  const [benchtop, setBenchtop] = useState('laminate');
  const [handle, setHandle] = useState('bar');
  const [wallColor, setWallColor] = useState('white');

  const handleAddCabinet = () => {
    setCabinetSequence([...cabinetSequence, { type: 'base', width: 600 }]);
  };

  const handleRemoveCabinet = (index: number) => {
    setCabinetSequence(cabinetSequence.filter((_, i) => i !== index));
  };

  const handleCabinetChange = (index: number, field: 'type' | 'width', value: string | number) => {
    const updated = [...cabinetSequence];
    updated[index] = { ...updated[index], [field]: value };
    setCabinetSequence(updated);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const config: KitchenConfig = {
      room: {
        width: 3600,
        depth: 3000,
      },
      run: {
        wall: 'north',
        length: runLength,
      },
      cabinets: cabinetSequence,
      style: {
        finish,
        benchtop,
        handle,
        wallColor,
      },
    };
    
    onSubmit(config);
  };

  const totalLength = cabinetSequence.reduce((sum, cab) => sum + cab.width, 0);

  return (
    <form onSubmit={handleSubmit} style={{ padding: '20px', maxWidth: '400px' }}>
      <h2>Kitchen Configuration</h2>
      
      <div style={{ marginBottom: '15px' }}>
        <label>
          Total Run Length (mm):
          <input
            type="number"
            value={runLength}
            onChange={(e) => setRunLength(Number(e.target.value))}
            style={{ width: '100%', padding: '5px', marginTop: '5px' }}
          />
        </label>
        <small style={{ color: '#666' }}>
          Current cabinet total: {totalLength}mm
        </small>
      </div>

      <div style={{ marginBottom: '15px' }}>
        <label>
          Finish:
          <select
            value={finish}
            onChange={(e) => setFinish(e.target.value)}
            style={{ width: '100%', padding: '5px', marginTop: '5px' }}
          >
            <option value="white_matte">White Matte</option>
            <option value="grey_matte">Grey Matte</option>
            <option value="oak">Oak</option>
            <option value="walnut">Walnut</option>
          </select>
        </label>
      </div>

      <div style={{ marginBottom: '15px' }}>
        <label>
          Benchtop:
          <select
            value={benchtop}
            onChange={(e) => setBenchtop(e.target.value)}
            style={{ width: '100%', padding: '5px', marginTop: '5px' }}
          >
            <option value="laminate">Laminate</option>
            <option value="stone">Stone</option>
            <option value="timber">Timber</option>
          </select>
        </label>
      </div>

      <div style={{ marginBottom: '15px' }}>
        <label>
          Handle Style:
          <select
            value={handle}
            onChange={(e) => setHandle(e.target.value)}
            style={{ width: '100%', padding: '5px', marginTop: '5px' }}
          >
            <option value="none">None</option>
            <option value="bar">Bar Handle</option>
            <option value="knob">Knob</option>
            <option value="cup">Cup Handle</option>
            <option value="pull">Pull Handle</option>
          </select>
        </label>
      </div>

      <div style={{ marginBottom: '15px' }}>
        <label>
          Wall Color:
          <select
            value={wallColor}
            onChange={(e) => setWallColor(e.target.value)}
            style={{ width: '100%', padding: '5px', marginTop: '5px' }}
          >
            <option value="white">White</option>
            <option value="cream">Cream</option>
            <option value="light_grey">Light Grey</option>
            <option value="beige">Beige</option>
            <option value="light_blue">Light Blue</option>
          </select>
        </label>
      </div>

      <div style={{ marginBottom: '15px' }}>
        <label>Cabinets:</label>
        {cabinetSequence.map((cabinet, index) => (
          <div key={index} style={{ display: 'flex', gap: '10px', marginTop: '10px', alignItems: 'center' }}>
            <select
              value={cabinet.type}
              onChange={(e) => handleCabinetChange(index, 'type', e.target.value)}
              style={{ padding: '5px' }}
            >
              <option value="base">Base</option>
              <option value="sink">Sink</option>
            </select>
            <input
              type="number"
              value={cabinet.width}
              onChange={(e) => handleCabinetChange(index, 'width', Number(e.target.value))}
              style={{ padding: '5px', width: '100px' }}
              placeholder="Width (mm)"
            />
            <button
              type="button"
              onClick={() => handleRemoveCabinet(index)}
              style={{ padding: '5px 10px' }}
            >
              Remove
            </button>
          </div>
        ))}
        <button
          type="button"
          onClick={handleAddCabinet}
          style={{ marginTop: '10px', padding: '5px 10px' }}
        >
          Add Cabinet
        </button>
      </div>

      <button
        type="submit"
        style={{
          width: '100%',
          padding: '10px',
          backgroundColor: '#007bff',
          color: 'white',
          border: 'none',
          borderRadius: '4px',
          cursor: 'pointer',
          fontSize: '16px',
        }}
      >
        Update Preview
      </button>
    </form>
  );
}
