# 🌊 OceanAI - Marine Intelligence Platform

A comprehensive Generative AI-powered oceanographic analysis system with natural language querying, ARIMA forecasting, tsunami prediction, fishery advisory, and marine weather integration.

![OceanAI Dashboard](https://img.shields.io/badge/OceanAI-Marine%20Intelligence-22d3ee)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4-06B6D4?logo=tailwindcss)

---

## ✨ Features

### 🤖 AI Assistant (Natural Language Querying)
- Interactive chat interface powered by Generative AI
- Natural language processing for oceanographic queries
- Context-aware responses for temperature, tsunami, fishing, and weather questions
- Real-time message streaming with typing indicators

### 📊 Live Ocean Dashboard
- **6 real-time metrics**: Sea Temperature, Salinity, Wave Height, Current Speed, pH Level, Dissolved O₂
- Live data simulation with trend indicators
- Interactive charts (Temperature/Salinity trends, Wave/Current analysis)
- All metrics update every 3 seconds

### 🌊 Tsunami Prediction Module
- **ARIMA(2,1,2) Predictive Model** for 72-hour forecasting
- 3-tier alert system: Warning, Watch, Advisory
- Risk assessment radar chart
- Global monitoring map with alert markers
- Real-time probability calculations and ETA estimates

### 🎣 Fishery Advisory System
- 4-zone monitoring with fish density tracking
- Species distribution pie chart (Tuna, Sardine, Mackerel, Cod)
- AI-generated recommendations for optimal fishing windows
- Catch volume analytics by zone

### 🌤️ Marine Weather Module
- 6-parameter weather monitoring (Wind, Temperature, Humidity, Visibility, Pressure, Precipitation)
- 24-hour hourly forecast with condition icons
- Wind & Wave trend visualization
- Marine-optimized weather insights

---

## 🚀 Getting Started

### Prerequisites
- **Node.js 20+** (required)
- **npm** or **yarn**

### Installation

1. **Extract the ZIP file** to your desired location

2. **Open in VS Code**:
   ```bash
   code oceanai-marine-platform
   ```

3. **Install dependencies**:
   ```bash
   npm install
   ```

4. **Start the development server**:
   ```bash
   npm run dev
   ```

5. **Open your browser** and navigate to:
   ```
   http://localhost:5173
   ```

---

## 📁 Project Structure

```
oceanai-marine-platform/
├── src/
│   ├── components/
│   │   └── ui/           # shadcn/ui components (40+ pre-installed)
│   ├── hooks/            # Custom React hooks
│   ├── lib/              # Utility functions
│   ├── types/            # TypeScript type definitions
│   ├── App.tsx           # Main application component
│   ├── App.css           # Application styles
│   ├── index.css         # Global styles & Tailwind
│   └── main.tsx          # Entry point
├── dist/                 # Production build
├── index.html            # HTML template
├── package.json          # Dependencies & scripts
├── tailwind.config.js    # Tailwind CSS configuration
├── tsconfig.json         # TypeScript configuration
└── vite.config.ts        # Vite configuration
```

---

## 🛠️ Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server (http://localhost:5173) |
| `npm run build` | Build for production |
| `npm run preview` | Preview production build locally |
| `npm run lint` | Run ESLint |

---

## 🎨 UI Components

The application uses **shadcn/ui** with 40+ pre-installed components:

- **Layout**: Card, Tabs, ScrollArea, Separator, Resizable
- **Forms**: Input, Button, Badge, Select, Checkbox, Radio
- **Feedback**: Alert, Progress, Skeleton, Toast
- **Overlay**: Dialog, Drawer, Dropdown, Popover, Tooltip
- **Data Display**: Avatar, Calendar, Carousel, Table
- **Navigation**: Breadcrumb, Command, Context Menu, Menubar

---

## 📊 Data Visualization

Powered by **Recharts**:
- Line Charts (Temperature/Salinity trends)
- Area Charts (Wave/Current analysis)
- Bar Charts (Catch volume by zone)
- Pie Charts (Species distribution)
- Radar Charts (Risk assessment matrix)

---

## 🗺️ Maps

Powered by **React-Leaflet**:
- Interactive global map
- Custom marker styling
- Tsunami alert zones
- Fishery zone locations

---

## 🤖 AI & Forecasting

### ARIMA Model
The application implements an ARIMA(2,1,2) predictive model for:
- 72-hour ocean temperature forecasting
- Confidence interval calculations
- Trend analysis and predictions

### AI Assistant
Simulated Generative AI responses for:
- Natural language ocean data queries
- Context-aware recommendations
- Alert notifications
- Summary generation

---

## 🌐 Tech Stack

| Technology | Purpose |
|------------|---------|
| React 19 | UI Framework |
| TypeScript 5.9 | Type Safety |
| Vite 7 | Build Tool |
| Tailwind CSS 3.4 | Styling |
| shadcn/ui | Component Library |
| Recharts | Data Visualization |
| React-Leaflet | Maps |
| Lucide React | Icons |
| ARIMA | Time-series Forecasting |

---

## 📝 Customization

### Changing Theme Colors

Edit `src/index.css`:

```css
:root {
  --primary: 187 85% 45%;        /* Cyan accent */
  --ocean-deep: 220 60% 8%;      /* Deep ocean */
  --ocean-surface: 187 85% 45%;  /* Ocean surface */
}
```

### Adding New Dashboard Metrics

Edit `src/App.tsx` in the `LiveDashboard` component:

```typescript
const metrics = [
  { label: 'Your Metric', value: '42', unit: 'units', icon: YourIcon, color: 'from-cyan-500 to-teal-500' },
];
```

### Adding New Chat Responses

Edit the `handleSend` function in the `AIChat` component:

```typescript
const responses = {
  'your-keyword': {
    content: 'Your AI response here',
    type: 'text'
  }
};
```

---

## 🔧 Troubleshooting

### Port Already in Use
If port 5173 is occupied, Vite will automatically use the next available port (5174, 5175, etc.).

### Node Modules Issues
If you encounter dependency issues:
```bash
rm -rf node_modules package-lock.json
npm install
```

### Build Errors
Make sure you're using Node.js 20+:
```bash
node --version
```

---

## 📄 License

MIT License - Feel free to use, modify, and distribute.

---

## 🙏 Credits

- **shadcn/ui** - Beautiful component library
- **Tailwind CSS** - Utility-first CSS framework
- **Recharts** - Composable charting library
- **Leaflet** - Open-source JavaScript library for mobile-friendly interactive maps
- **Lucide** - Beautiful & consistent icon toolkit

---

## 📧 Support

For issues or questions, please refer to the documentation or create an issue in the repository.

---

**Built with ❤️ for marine researchers and ocean enthusiasts worldwide.**
