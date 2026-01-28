# Cabinet Quote Demo

A pre-sales quoting and 3D preview system for cabinet factories. This MVP generates rough quotes (±10-15%) and provides a lightweight 3D visualization to help qualify customers before assigning a designer.

## Architecture

- **Frontend**: React + TypeScript + Babylon.js (runs on port 3000)
- **Backend**: .NET 8 Web API (runs on port 5000)

## Quick Start

### Prerequisites

- Node.js 18+ and npm
- .NET 8 SDK

### Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

The frontend will be available at `http://localhost:3000`

### Backend Setup

Open a new terminal and run:

```bash
cd backend
dotnet restore
dotnet run
```

The backend API will be available at `http://localhost:5000`

**Note**: Make sure both frontend and backend are running simultaneously for the app to work.

## Usage

1. Configure the kitchen layout using the form on the left
2. View the 3D preview on the right
3. Click "Get Rough Quote" to receive pricing estimate

## Key Features

- Simple cabinet layout input
- Real-time 3D preview (Babylon.js)
- Rule-based pricing calculator
- Rough quote generation (±15% accuracy)
- Lead time estimation

## Constraints

- **Not a CAD system** - Simple box geometry only
- **Not manufacturing-accurate** - For sales qualification only
- **No database** - In-memory pricing rules
- **No authentication** - Internal tool for demo purposes

## Project Structure

```
frontend/
├── src/
│   ├── components/     # React components
│   ├── scene/         # Babylon.js 3D scene
│   ├── api/           # API client
│   └── models/        # TypeScript models

backend/
├── Controllers/       # API endpoints
├── Domain/            # Business logic & pricing
└── Program.cs         # Entry point
```
