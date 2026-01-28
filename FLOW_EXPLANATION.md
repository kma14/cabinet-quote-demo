# Cabinet Drawing & Quote Flow Explanation

## Important Clarification

**Cabinets are NOT drawn based on the quote.** The quote is just a **price calculation**. The 3D preview is drawn from the **user's input configuration** (KitchenConfig), which happens **before** the quote is calculated.

## Complete Flow Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│ 1. USER INPUT (KitchenForm.tsx)                                 │
│    - User enters: run length, cabinet sequence, finish, benchtop│
│    - Creates: KitchenConfig object                              │
└────────────────────┬────────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────────┐
│ 2. UPDATE PREVIEW (App.tsx → CabinetScene.ts)                  │
│    - handleConfigSubmit(config) is called                       │
│    - sceneRef.current.updateKitchen(config)                     │
│    - This draws the 3D preview IMMEDIATELY                      │
└────────────────────┬────────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────────┐
│ 3. DRAWING PROCESS (CabinetScene.updateKitchen)                │
│                                                                  │
│    For each cabinet in config.cabinets:                        │
│    ├─ Extract: width (mm), type (base/sink)                    │
│    ├─ Convert: width from mm to meters (width / 1000)          │
│    ├─ Calculate position:                                       │
│    │   - Start X = -totalRunLength / 2 (centered)              │
│    │   - Y = cabinetHeight / 2000 (half height = 0.45m)         │
│    │   - Z = 0                                                  │
│    ├─ Create box mesh:                                          │
│    │   - Width: cabinet.width / 1000 (meters)                  │
│    │   - Depth: 600mm / 1000 = 0.6m (standard)                 │
│    │   - Height: 900mm / 1000 = 0.9m (standard)                │
│    └─ Apply material color based on config.style.finish        │
│                                                                  │
│    Create benchtop:                                             │
│    ├─ Length: config.run.length / 1000 (meters)                │
│    ├─ Depth: 650mm / 1000 (600mm cabinet + 50mm overhang)      │
│    ├─ Height: 40mm / 1000 = 0.04m (thickness)                  │
│    ├─ Position: Y = 0.9m + 0.02m = 0.92m (on top of cabinets) │
│    └─ Apply material color based on config.style.benchtop      │
└────────────────────┬────────────────────────────────────────────┘
                     │
                     │ (3D Preview is now visible)
                     │
                     ▼
┌─────────────────────────────────────────────────────────────────┐
│ 4. USER CLICKS "Get Rough Quote" (QuotePanel.tsx)              │
│    - handleGetQuote() is called                                 │
└────────────────────┬────────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────────┐
│ 5. API CALL (quoteApi.ts → Backend)                            │
│    - Sends KitchenConfig to POST /api/quote                     │
│    - Same config that was used for drawing                      │
└────────────────────┬────────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────────┐
│ 6. BACKEND CALCULATION (QuoteController → QuoteCalculator)      │
│                                                                  │
│    For each cabinet:                                            │
│    ├─ Calculate units: cabinet.width / 600                      │
│    ├─ Base price: units × $800 (per 600mm unit)                │
│    └─ If sink: multiply by 1.4                                  │
│                                                                  │
│    Benchtop cost:                                                │
│    ├─ Length in meters: run.length / 1000                      │
│    ├─ Base cost: length × $450 (per linear metre)              │
│    └─ Apply multiplier based on benchtop type                  │
│                                                                  │
│    Apply finish multiplier:                                      │
│    └─ Total price × finish multiplier (1.0 to 1.5)             │
│                                                                  │
│    Calculate lead time:                                          │
│    └─ Based on number of cabinets (4-8 weeks)                  │
└────────────────────┬────────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────────┐
│ 7. RETURN QUOTE (QuoteResponse)                                 │
│    {                                                             │
│      estimatedPrice: 18500,                                     │
│      range: "±15%",                                             │
│      leadTimeWeeks: 6                                           │
│    }                                                             │
└────────────────────┬────────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────────┐
│ 8. DISPLAY QUOTE (QuotePanel.tsx)                              │
│    - Shows price, range, and lead time                          │
│    - 3D preview remains unchanged (already drawn)                │
└─────────────────────────────────────────────────────────────────┘
```

## Key Points

### 1. Drawing Happens FIRST (Before Quote)
- When user clicks "Update Preview", the 3D scene is drawn immediately
- Drawing uses: `config.cabinets[]` array with width and type
- No quote data is needed for drawing

### 2. Quote is Calculated SEPARATELY
- Quote calculation happens when user clicks "Get Rough Quote"
- Uses the SAME KitchenConfig that was used for drawing
- Quote does NOT affect the 3D preview

### 3. Material Dimensions Used for Drawing

**Cabinets:**
- Width: From `config.cabinets[].width` (user input in mm)
- Depth: Fixed at 600mm (standard cabinet depth)
- Height: Fixed at 900mm (standard cabinet height)

**Benchtop:**
- Length: From `config.run.length` (user input in mm)
- Depth: 650mm (600mm cabinet + 50mm overhang)
- Height: 40mm (standard benchtop thickness)

### 4. Material Dimensions Used for Pricing

**Cabinets:**
- Price per 600mm unit: $800
- Sink multiplier: 1.4x
- Finish multiplier: 1.0x to 1.5x

**Benchtop:**
- Cost per linear metre: $450
- Type multipliers: Laminate 1.0x, Stone 2.5x, Timber 1.8x

## Code Flow Example

```typescript
// Step 1: User submits form
<KitchenForm onSubmit={handleConfigSubmit} />
  ↓
// Step 2: Config created
const config: KitchenConfig = {
  cabinets: [
    { type: 'base', width: 600 },  // 600mm wide
    { type: 'base', width: 900 },  // 900mm wide
    { type: 'sink', width: 600 }   // 600mm wide
  ],
  run: { length: 3200 },  // 3200mm total
  style: { finish: 'white_matte', benchtop: 'laminate' }
}
  ↓
// Step 3: Draw 3D preview (IMMEDIATE)
sceneRef.current.updateKitchen(config)
  ↓
// For each cabinet:
cabinetBuilder.createCabinet(
  600,   // width in mm
  600,   // depth in mm (fixed)
  900,   // height in mm (fixed)
  position // calculated position
)
  ↓
// Step 4: User clicks "Get Quote"
handleGetQuote()
  ↓
// Step 5: Send same config to backend
getQuote(config) → POST /api/quote
  ↓
// Step 6: Backend calculates price
QuoteCalculator.Calculate(config)
  - Cabinet 1: 600mm = 1 unit × $800 = $800
  - Cabinet 2: 900mm = 1.5 units × $800 = $1200
  - Cabinet 3: 600mm sink = 1 unit × $800 × 1.4 = $1120
  - Benchtop: 3.2m × $450 = $1440
  - Total: $4560 × 1.0 (white_matte) = $4560
  ↓
// Step 7: Display quote
QuotePanel shows: $4,560 ±15%, 4-6 weeks
```

## Summary

- **Drawing**: Uses `KitchenConfig.cabinets[]` → Creates 3D boxes with exact dimensions
- **Pricing**: Uses `KitchenConfig.cabinets[]` → Calculates cost based on width and type
- **No connection**: Quote does NOT change the drawing. Drawing happens first, quote happens later.
