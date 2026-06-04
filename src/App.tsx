import { useState, useEffect, useRef } from 'react';
import './App.css';
import { 
  Waves, Wind, Thermometer, Droplets, Fish, AlertTriangle, 
  MessageSquare, BarChart3, Brain, Menu, X,
  Send, TrendingUp, Sun, CloudRain, Navigation,
  Activity, Shield, Database, Sparkles, ChevronRight, Clock,
  Target, Globe, Cpu, LineChart, Radar
} from 'lucide-react';
import { 
  LineChart as ReLineChart, Line, AreaChart, Area, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar as ReRadar
} from 'recharts';
import { MapContainer, TileLayer, CircleMarker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';

import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Progress } from '@/components/ui/progress';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';

// Types
interface OceanData {
  timestamp: string;
  temperature: number;
  salinity: number;
  waveHeight: number;
  currentSpeed: number;
  ph: number;
  oxygen: number;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  type?: 'text' | 'chart' | 'alert' | 'summary';
}

interface TsunamiAlert {
  id: string;
  region: string;
  magnitude: number;
  probability: number;
  eta: string;
  status: 'watch' | 'warning' | 'advisory';
  coordinates: [number, number];
}

interface FisheryZone {
  id: string;
  name: string;
  fishDensity: number;
  temperature: number;
  recommendation: string;
  coordinates: [number, number];
}

// Mock Data Generation
const generateOceanData = (): OceanData[] => {
  const data: OceanData[] = [];
  const now = new Date();
  for (let i = 30; i >= 0; i--) {
    const time = new Date(now.getTime() - i * 60 * 60 * 1000);
    data.push({
      timestamp: time.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
      temperature: 18 + Math.sin(i * 0.3) * 3 + Math.random() * 0.5,
      salinity: 35 + Math.cos(i * 0.2) * 0.5 + Math.random() * 0.2,
      waveHeight: 1.5 + Math.sin(i * 0.4) * 1.2 + Math.random() * 0.3,
      currentSpeed: 0.8 + Math.cos(i * 0.3) * 0.4 + Math.random() * 0.2,
      ph: 8.1 + Math.sin(i * 0.1) * 0.1 + Math.random() * 0.05,
      oxygen: 6.5 + Math.cos(i * 0.25) * 0.8 + Math.random() * 0.3,
    });
  }
  return data;
};

const generateForecastData = () => {
  const data = [];
  const now = new Date();
  for (let i = 0; i < 72; i++) {
    const time = new Date(now.getTime() + i * 60 * 60 * 1000);
    data.push({
      timestamp: time.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
      predicted: 18 + Math.sin(i * 0.15) * 4 + Math.random() * 0.3,
      upper: 18 + Math.sin(i * 0.15) * 4 + 1.5,
      lower: 18 + Math.sin(i * 0.15) * 4 - 1.5,
      confidence: 95 - i * 0.5,
    });
  }
  return data;
};

const tsunamiAlerts: TsunamiAlert[] = [
  { id: '1', region: 'Pacific Ring - Japan Coast', magnitude: 7.8, probability: 0.85, eta: '2h 15m', status: 'warning', coordinates: [35.6762, 140.6503] },
  { id: '2', region: 'Indian Ocean - Sumatra', magnitude: 6.5, probability: 0.45, eta: '4h 30m', status: 'watch', coordinates: [-0.7893, 100.6503] },
  { id: '3', region: 'Mediterranean - Aegean Sea', magnitude: 5.8, probability: 0.25, eta: '6h 00m', status: 'advisory', coordinates: [37.9838, 23.7275] },
];

const fisheryZones: FisheryZone[] = [
  { id: '1', name: 'North Atlantic Zone A', fishDensity: 85, temperature: 12.5, recommendation: 'Optimal - High tuna migration detected', coordinates: [45.5, -35.0] },
  { id: '2', name: 'Pacific Zone B', fishDensity: 62, temperature: 18.2, recommendation: 'Good - Sardine schools forming', coordinates: [20.0, -125.0] },
  { id: '3', name: 'Indian Ocean Zone C', fishDensity: 45, temperature: 26.8, recommendation: 'Moderate - Monitor current patterns', coordinates: [-10.0, 80.0] },
  { id: '4', name: 'Arctic Zone D', fishDensity: 28, temperature: 4.1, recommendation: 'Low - Seasonal migration ended', coordinates: [70.0, -50.0] },
];

const weatherData = [
  { parameter: 'Wind Speed', value: 24, unit: 'knots', status: 'moderate', icon: Wind },
  { parameter: 'Air Temperature', value: 22, unit: '°C', status: 'optimal', icon: Thermometer },
  { parameter: 'Humidity', value: 78, unit: '%', status: 'high', icon: Droplets },
  { parameter: 'Visibility', value: 12, unit: 'km', status: 'good', icon: Sun },
  { parameter: 'Pressure', value: 1013, unit: 'hPa', status: 'stable', icon: Activity },
  { parameter: 'Precipitation', value: 0, unit: 'mm', status: 'none', icon: CloudRain },
];

// ARIMA Forecasting Component
const ARIMAForecast = () => {
  const forecastData = generateForecastData();
  
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h4 className="text-sm font-medium text-cyan-400">ARIMA Predictive Model</h4>
          <p className="text-xs text-muted-foreground">72-hour forecast with confidence intervals</p>
        </div>
        <Badge variant="outline" className="border-cyan-500/30 text-cyan-400">
          <Brain className="w-3 h-3 mr-1" />
          AI-Powered
        </Badge>
      </div>
      <ResponsiveContainer width="100%" height={250}>
        <AreaChart data={forecastData}>
          <defs>
            <linearGradient id="colorPredicted" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#22d3ee" stopOpacity={0.3}/>
              <stop offset="95%" stopColor="#22d3ee" stopOpacity={0}/>
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
          <XAxis dataKey="timestamp" stroke="rgba(255,255,255,0.3)" fontSize={10} />
          <YAxis stroke="rgba(255,255,255,0.3)" fontSize={10} />
          <Tooltip 
            contentStyle={{ backgroundColor: 'rgba(0,0,0,0.8)', border: '1px solid rgba(34,211,238,0.3)', borderRadius: '8px' }}
            labelStyle={{ color: '#22d3ee' }}
          />
          <Area type="monotone" dataKey="upper" stroke="none" fill="rgba(34,211,238,0.1)" />
          <Area type="monotone" dataKey="lower" stroke="none" fill="rgba(0,0,0,0.5)" />
          <Area type="monotone" dataKey="predicted" stroke="#22d3ee" fill="url(#colorPredicted)" strokeWidth={2} />
        </AreaChart>
      </ResponsiveContainer>
      <div className="flex items-center justify-between text-xs">
        <span className="text-muted-foreground">Model: ARIMA(2,1,2)</span>
        <span className="text-cyan-400">Confidence: 92.4%</span>
      </div>
    </div>
  );
};

// AI Chat Component
const AIChat = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      role: 'assistant',
      content: 'Welcome to OceanAI! I can help you analyze oceanographic data, predict marine conditions, and provide insights. Try asking me about:\n\n• Current sea temperatures\n• Tsunami risk assessment\n• Optimal fishing zones\n• Weather patterns\n• Historical trend analysis',
      timestamp: new Date(),
      type: 'text'
    }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim()) return;
    
    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: new Date(),
      type: 'text'
    };
    
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsTyping(true);
    
    // Simulate AI response
    setTimeout(() => {
      const responses: Record<string, { content: string; type: ChatMessage['type'] }> = {
        'temperature': {
          content: 'Current sea surface temperature in the Pacific region is 18.4°C, showing a warming trend of +0.3°C over the past 24 hours. The ARIMA model predicts temperatures will peak at 21.2°C in the next 48 hours before gradually declining.',
          type: 'summary'
        },
        'tsunami': {
          content: '⚠️ TSUNAMI ALERT: High-risk warning active for Japan Coast (Magnitude 7.8, 85% probability). Estimated arrival time: 2h 15m. All vessels advised to move to deep waters immediately.',
          type: 'alert'
        },
        'fish': {
          content: 'Based on current ocean conditions and migration patterns, I recommend Zone A (North Atlantic) for optimal catch rates. Fish density is at 85% with tuna schools actively migrating through the area.',
          type: 'summary'
        },
        'default': {
          content: 'I have analyzed your query against our oceanographic database. The data shows normal seasonal variations with no significant anomalies detected. Would you like me to generate a detailed report or visualization?',
          type: 'text'
        }
      };
      
      const lowerInput = input.toLowerCase();
      const responseKey = Object.keys(responses).find(key => lowerInput.includes(key)) || 'default';
      const response = responses[responseKey];
      
      const aiMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: response.content,
        timestamp: new Date(),
        type: response.type
      };
      
      setMessages(prev => [...prev, aiMessage]);
      setIsTyping(false);
    }, 1500);
  };

  return (
    <Card className="h-full flex flex-col bg-gradient-to-br from-slate-900/90 to-slate-800/90 border-cyan-500/20">
      <CardHeader className="pb-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500 to-teal-600 flex items-center justify-center glow-cyan">
            <Brain className="w-5 h-5 text-white" />
          </div>
          <div>
            <CardTitle className="text-lg text-white">OceanAI Assistant</CardTitle>
            <CardDescription className="text-cyan-400/70">Powered by Generative AI</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="flex-1 flex flex-col">
        <ScrollArea className="flex-1 pr-4 mb-4">
          <div className="space-y-4">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-3 ${
                    msg.role === 'user'
                      ? 'bg-gradient-to-r from-cyan-600 to-teal-600 text-white'
                      : msg.type === 'alert'
                      ? 'bg-red-500/20 border border-red-500/30 text-red-200'
                      : 'bg-slate-800/80 border border-cyan-500/20 text-slate-200'
                  }`}
                >
                  {msg.type === 'alert' && (
                    <div className="flex items-center gap-2 mb-2">
                      <AlertTriangle className="w-4 h-4 text-red-400" />
                      <span className="text-xs font-semibold text-red-400">ALERT</span>
                    </div>
                  )}
                  <p className="text-sm whitespace-pre-line">{msg.content}</p>
                  <span className="text-xs opacity-50 mt-2 block">
                    {msg.timestamp.toLocaleTimeString()}
                  </span>
                </div>
              </div>
            ))}
            {isTyping && (
              <div className="flex justify-start">
                <div className="bg-slate-800/80 border border-cyan-500/20 rounded-2xl px-4 py-3">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce" />
                    <div className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce delay-100" />
                    <div className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce delay-200" />
                  </div>
                </div>
              </div>
            )}
            <div ref={scrollRef} />
          </div>
        </ScrollArea>
        <div className="flex gap-2">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Ask about ocean conditions, forecasts, or recommendations..."
            className="flex-1 bg-slate-800/50 border-cyan-500/30 text-white placeholder:text-slate-500 focus:border-cyan-500"
          />
          <Button 
            onClick={handleSend}
            className="bg-gradient-to-r from-cyan-600 to-teal-600 hover:from-cyan-500 hover:to-teal-500"
          >
            <Send className="w-4 h-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

// Live Dashboard Component
const LiveDashboard = () => {
  const [oceanData, setOceanData] = useState<OceanData[]>([]);
  const [currentMetrics, setCurrentMetrics] = useState({
    temperature: 18.4,
    salinity: 35.2,
    waveHeight: 2.1,
    currentSpeed: 0.9,
    ph: 8.08,
    oxygen: 6.8
  });

  useEffect(() => {
    setOceanData(generateOceanData());
    const interval = setInterval(() => {
      setCurrentMetrics(prev => ({
        temperature: prev.temperature + (Math.random() - 0.5) * 0.1,
        salinity: prev.salinity + (Math.random() - 0.5) * 0.05,
        waveHeight: Math.max(0.5, prev.waveHeight + (Math.random() - 0.5) * 0.2),
        currentSpeed: Math.max(0.1, prev.currentSpeed + (Math.random() - 0.5) * 0.1),
        ph: prev.ph + (Math.random() - 0.5) * 0.02,
        oxygen: prev.oxygen + (Math.random() - 0.5) * 0.1,
      }));
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const metrics = [
    { label: 'Sea Temperature', value: currentMetrics.temperature.toFixed(1), unit: '°C', icon: Thermometer, color: 'from-orange-500 to-red-500', trend: '+0.3' },
    { label: 'Salinity', value: currentMetrics.salinity.toFixed(1), unit: 'PSU', icon: Droplets, color: 'from-blue-500 to-cyan-500', trend: '-0.1' },
    { label: 'Wave Height', value: currentMetrics.waveHeight.toFixed(1), unit: 'm', icon: Waves, color: 'from-cyan-500 to-teal-500', trend: '+0.2' },
    { label: 'Current Speed', value: currentMetrics.currentSpeed.toFixed(1), unit: 'm/s', icon: Wind, color: 'from-teal-500 to-emerald-500', trend: '0.0' },
    { label: 'pH Level', value: currentMetrics.ph.toFixed(2), unit: '', icon: Activity, color: 'from-purple-500 to-pink-500', trend: '-0.01' },
    { label: 'Dissolved O₂', value: currentMetrics.oxygen.toFixed(1), unit: 'mg/L', icon: Sparkles, color: 'from-emerald-500 to-green-500', trend: '+0.1' },
  ];

  return (
    <div className="space-y-6">
      {/* Real-time Metrics Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {metrics.map((metric, idx) => (
          <Card key={idx} className="bg-gradient-to-br from-slate-900/80 to-slate-800/80 border-cyan-500/10 hover:border-cyan-500/30 transition-all group">
            <CardContent className="p-4">
              <div className="flex items-start justify-between mb-2">
                <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${metric.color} flex items-center justify-center`}>
                  <metric.icon className="w-4 h-4 text-white" />
                </div>
                <Badge variant="outline" className={`text-xs ${metric.trend.startsWith('+') ? 'text-green-400 border-green-500/30' : metric.trend.startsWith('-') ? 'text-red-400 border-red-500/30' : 'text-slate-400'}`}>
                  {metric.trend}
                </Badge>
              </div>
              <div className="mt-2">
                <p className="text-2xl font-bold text-white">{metric.value}</p>
                <p className="text-xs text-slate-400">{metric.unit}</p>
              </div>
              <p className="text-xs text-slate-500 mt-1">{metric.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="bg-gradient-to-br from-slate-900/80 to-slate-800/80 border-cyan-500/20">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-white flex items-center gap-2">
                  <LineChart className="w-5 h-5 text-cyan-400" />
                  Temperature & Salinity Trends
                </CardTitle>
                <CardDescription className="text-slate-400">Real-time monitoring (last 30 hours)</CardDescription>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                <span className="text-xs text-green-400">LIVE</span>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <ReLineChart data={oceanData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="timestamp" stroke="rgba(255,255,255,0.3)" fontSize={10} />
                <YAxis yAxisId="left" stroke="rgba(255,255,255,0.3)" fontSize={10} />
                <YAxis yAxisId="right" orientation="right" stroke="rgba(255,255,255,0.3)" fontSize={10} />
                <Tooltip 
                  contentStyle={{ backgroundColor: 'rgba(0,0,0,0.8)', border: '1px solid rgba(34,211,238,0.3)', borderRadius: '8px' }}
                  labelStyle={{ color: '#22d3ee' }}
                />
                <Line yAxisId="left" type="monotone" dataKey="temperature" stroke="#f97316" strokeWidth={2} dot={false} />
                <Line yAxisId="right" type="monotone" dataKey="salinity" stroke="#22d3ee" strokeWidth={2} dot={false} />
              </ReLineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-slate-900/80 to-slate-800/80 border-cyan-500/20">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-white flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-cyan-400" />
                  Wave & Current Analysis
                </CardTitle>
                <CardDescription className="text-slate-400">Ocean dynamics monitoring</CardDescription>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                <span className="text-xs text-green-400">LIVE</span>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <AreaChart data={oceanData}>
                <defs>
                  <linearGradient id="colorWave" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#22d3ee" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#22d3ee" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="timestamp" stroke="rgba(255,255,255,0.3)" fontSize={10} />
                <YAxis stroke="rgba(255,255,255,0.3)" fontSize={10} />
                <Tooltip 
                  contentStyle={{ backgroundColor: 'rgba(0,0,0,0.8)', border: '1px solid rgba(34,211,238,0.3)', borderRadius: '8px' }}
                  labelStyle={{ color: '#22d3ee' }}
                />
                <Area type="monotone" dataKey="waveHeight" stroke="#22d3ee" fill="url(#colorWave)" strokeWidth={2} />
                <Line type="monotone" dataKey="currentSpeed" stroke="#10b981" strokeWidth={2} dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* ARIMA Forecast */}
      <Card className="bg-gradient-to-br from-slate-900/80 to-slate-800/80 border-cyan-500/20">
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2">
            <Brain className="w-5 h-5 text-cyan-400" />
            ARIMA Predictive Analytics
          </CardTitle>
          <CardDescription className="text-slate-400">72-hour temperature forecast using ARIMA(2,1,2) model</CardDescription>
        </CardHeader>
        <CardContent>
          <ARIMAForecast />
        </CardContent>
      </Card>
    </div>
  );
};

// Tsunami Prediction Module
const TsunamiModule = () => {
  return (
    <div className="space-y-6">
      {/* Alert Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-gradient-to-br from-red-950/50 to-red-900/30 border-red-500/30">
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-red-500/20 flex items-center justify-center">
                <AlertTriangle className="w-6 h-6 text-red-400" />
              </div>
              <div>
                <p className="text-3xl font-bold text-red-400">1</p>
                <p className="text-sm text-red-300/70">Active Warning</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-yellow-950/50 to-yellow-900/30 border-yellow-500/30">
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-yellow-500/20 flex items-center justify-center">
                <Target className="w-6 h-6 text-yellow-400" />
              </div>
              <div>
                <p className="text-3xl font-bold text-yellow-400">1</p>
                <p className="text-sm text-yellow-300/70">Watch Status</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-blue-950/50 to-blue-900/30 border-blue-500/30">
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-blue-500/20 flex items-center justify-center">
                <Shield className="w-6 h-6 text-blue-400" />
              </div>
              <div>
                <p className="text-3xl font-bold text-blue-400">1</p>
                <p className="text-sm text-blue-300/70">Advisory</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Alert Details */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="bg-gradient-to-br from-slate-900/80 to-slate-800/80 border-cyan-500/20">
          <CardHeader>
            <CardTitle className="text-white flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-red-400" />
              Active Tsunami Alerts
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {tsunamiAlerts.map((alert) => (
                <div 
                  key={alert.id} 
                  className={`p-4 rounded-xl border ${
                    alert.status === 'warning' 
                      ? 'bg-red-500/10 border-red-500/30' 
                      : alert.status === 'watch'
                      ? 'bg-yellow-500/10 border-yellow-500/30'
                      : 'bg-blue-500/10 border-blue-500/30'
                  }`}
                >
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <h4 className="font-semibold text-white">{alert.region}</h4>
                      <p className="text-sm text-slate-400">Magnitude: {alert.magnitude}</p>
                    </div>
                    <Badge 
                      className={
                        alert.status === 'warning' 
                          ? 'bg-red-500/20 text-red-400 border-red-500/30' 
                          : alert.status === 'watch'
                          ? 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30'
                          : 'bg-blue-500/20 text-blue-400 border-blue-500/30'
                      }
                    >
                      {alert.status.toUpperCase()}
                    </Badge>
                  </div>
                  <div className="grid grid-cols-2 gap-4 mt-3">
                    <div>
                      <p className="text-xs text-slate-500">Probability</p>
                      <div className="flex items-center gap-2">
                        <Progress value={alert.probability * 100} className="h-2 flex-1" />
                        <span className="text-sm font-medium text-white">{(alert.probability * 100).toFixed(0)}%</span>
                      </div>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500">ETA</p>
                      <p className="text-sm font-medium text-white flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {alert.eta}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Risk Assessment Radar */}
        <Card className="bg-gradient-to-br from-slate-900/80 to-slate-800/80 border-cyan-500/20">
          <CardHeader>
            <CardTitle className="text-white flex items-center gap-2">
              <Radar className="w-5 h-5 text-cyan-400" />
              Risk Assessment Matrix
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={280}>
              <RadarChart data={[
                { subject: 'Magnitude', A: 85, fullMark: 100 },
                { subject: 'Probability', A: 70, fullMark: 100 },
                { subject: 'Population', A: 90, fullMark: 100 },
                { subject: 'Infrastructure', A: 75, fullMark: 100 },
                { subject: 'Response Time', A: 60, fullMark: 100 },
                { subject: 'Wave Energy', A: 80, fullMark: 100 },
              ]}>
                <PolarGrid stroke="rgba(255,255,255,0.1)" />
                <PolarAngleAxis dataKey="subject" tick={{ fill: 'rgba(255,255,255,0.6)', fontSize: 11 }} />
                <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 9 }} />
                <ReRadar name="Risk Level" dataKey="A" stroke="#22d3ee" fill="#22d3ee" fillOpacity={0.3} />
              </RadarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Global Map */}
      <Card className="bg-gradient-to-br from-slate-900/80 to-slate-800/80 border-cyan-500/20">
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2">
            <Globe className="w-5 h-5 text-cyan-400" />
            Global Tsunami Monitoring
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-[300px] rounded-xl overflow-hidden">
            <MapContainer 
              center={[20, 0]} 
              zoom={2} 
              style={{ height: '100%', width: '100%', background: '#0f172a' }}
              scrollWheelZoom={false}
            >
              <TileLayer
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              {tsunamiAlerts.map((alert) => (
                <CircleMarker
                  key={alert.id}
                  center={alert.coordinates}
                  radius={15}
                  pathOptions={{
                    fillColor: alert.status === 'warning' ? '#ef4444' : alert.status === 'watch' ? '#eab308' : '#3b82f6',
                    color: alert.status === 'warning' ? '#ef4444' : alert.status === 'watch' ? '#eab308' : '#3b82f6',
                    fillOpacity: 0.6,
                    weight: 2
                  }}
                >
                  <Popup>
                    <div className="text-slate-900">
                      <h4 className="font-bold">{alert.region}</h4>
                      <p>Magnitude: {alert.magnitude}</p>
                      <p>ETA: {alert.eta}</p>
                    </div>
                  </Popup>
                </CircleMarker>
              ))}
            </MapContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

// Fishery Advisory Module
const FisheryModule = () => {
  const speciesData = [
    { name: 'Tuna', value: 35, color: '#22d3ee' },
    { name: 'Sardine', value: 25, color: '#10b981' },
    { name: 'Mackerel', value: 20, color: '#f59e0b' },
    { name: 'Cod', value: 15, color: '#8b5cf6' },
    { name: 'Other', value: 5, color: '#6b7280' },
  ];

  return (
    <div className="space-y-6">
      {/* Zone Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {fisheryZones.map((zone) => (
          <Card key={zone.id} className="bg-gradient-to-br from-slate-900/80 to-slate-800/80 border-cyan-500/20 hover:border-cyan-500/40 transition-all">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-3">
                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-cyan-500 to-teal-600 flex items-center justify-center">
                  <Fish className="w-5 h-5 text-white" />
                </div>
                <Badge 
                  className={
                    zone.fishDensity >= 70 
                      ? 'bg-green-500/20 text-green-400' 
                      : zone.fishDensity >= 50 
                      ? 'bg-yellow-500/20 text-yellow-400'
                      : 'bg-red-500/20 text-red-400'
                  }
                >
                  {zone.fishDensity >= 70 ? 'Optimal' : zone.fishDensity >= 50 ? 'Good' : 'Low'}
                </Badge>
              </div>
              <h4 className="font-semibold text-white text-sm mb-1">{zone.name}</h4>
              <div className="space-y-2">
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-400">Fish Density</span>
                    <span className="text-white">{zone.fishDensity}%</span>
                  </div>
                  <Progress value={zone.fishDensity} className="h-1.5" />
                </div>
                <p className="text-xs text-cyan-400/80">{zone.recommendation}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="bg-gradient-to-br from-slate-900/80 to-slate-800/80 border-cyan-500/20">
          <CardHeader>
            <CardTitle className="text-white flex items-center gap-2">
              <PieChart className="w-5 h-5 text-cyan-400" />
              Species Distribution
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={speciesData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={90}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {speciesData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ backgroundColor: 'rgba(0,0,0,0.8)', border: '1px solid rgba(34,211,238,0.3)', borderRadius: '8px' }}
                  labelStyle={{ color: '#22d3ee' }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex flex-wrap justify-center gap-3 mt-2">
              {speciesData.map((item) => (
                <div key={item.name} className="flex items-center gap-1">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                  <span className="text-xs text-slate-400">{item.name} ({item.value}%)</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-slate-900/80 to-slate-800/80 border-cyan-500/20">
          <CardHeader>
            <CardTitle className="text-white flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-cyan-400" />
              Catch Volume by Zone
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={fisheryZones.map(z => ({ name: z.name.split(' ')[0], density: z.fishDensity, temp: z.temperature }))}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="name" stroke="rgba(255,255,255,0.3)" fontSize={10} />
                <YAxis stroke="rgba(255,255,255,0.3)" fontSize={10} />
                <Tooltip 
                  contentStyle={{ backgroundColor: 'rgba(0,0,0,0.8)', border: '1px solid rgba(34,211,238,0.3)', borderRadius: '8px' }}
                  labelStyle={{ color: '#22d3ee' }}
                />
                <Bar dataKey="density" fill="#22d3ee" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Advisory Panel */}
      <Card className="bg-gradient-to-br from-slate-900/80 to-slate-800/80 border-cyan-500/20">
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-cyan-400" />
            AI-Generated Fishing Recommendations
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-gradient-to-r from-green-500/10 to-emerald-500/10 border border-green-500/20">
              <h4 className="font-semibold text-green-400 flex items-center gap-2 mb-2">
                <Target className="w-4 h-4" />
                Primary Recommendation
              </h4>
              <p className="text-sm text-slate-300">
                Focus operations on North Atlantic Zone A. High tuna migration detected with optimal temperature conditions (12.5°C). 
                Expected catch rate: 2.3x above average. Best fishing window: 04:00-08:00 UTC.
              </p>
            </div>
            <div className="p-4 rounded-xl bg-gradient-to-r from-yellow-500/10 to-orange-500/10 border border-yellow-500/20">
              <h4 className="font-semibold text-yellow-400 flex items-center gap-2 mb-2">
                <Clock className="w-4 h-4" />
                Seasonal Forecast
              </h4>
              <p className="text-sm text-slate-300">
                Sardine season peaking in Pacific Zone B. Schools forming at 50-80m depth. 
                ARIMA model predicts optimal conditions for next 72 hours with 89% confidence.
              </p>
            </div>
            <div className="p-4 rounded-xl bg-gradient-to-r from-blue-500/10 to-cyan-500/10 border border-blue-500/20">
              <h4 className="font-semibold text-blue-400 flex items-center gap-2 mb-2">
                <Navigation className="w-4 h-4" />
                Navigation Advisory
              </h4>
              <p className="text-sm text-slate-300">
                Moderate currents in Indian Ocean Zone C. Recommend vessels with 200+ HP engines. 
                Monitor real-time current updates every 2 hours.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

// Weather Module
const WeatherModule = () => {
  const hourlyForecast = [
    { time: 'Now', temp: 22, wind: 24, wave: 2.1, condition: 'clear' },
    { time: '+3h', temp: 21, wind: 26, wave: 2.3, condition: 'cloudy' },
    { time: '+6h', temp: 20, wind: 28, wave: 2.5, condition: 'rain' },
    { time: '+9h', temp: 19, wind: 25, wave: 2.2, condition: 'cloudy' },
    { time: '+12h', temp: 20, wind: 22, wave: 1.9, condition: 'clear' },
    { time: '+15h', temp: 21, wind: 20, wave: 1.7, condition: 'clear' },
    { time: '+18h', temp: 22, wind: 18, wave: 1.5, condition: 'clear' },
    { time: '+21h', temp: 21, wind: 19, wave: 1.6, condition: 'cloudy' },
  ];

  return (
    <div className="space-y-6">
      {/* Current Conditions */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {weatherData.map((item, idx) => (
          <Card key={idx} className="bg-gradient-to-br from-slate-900/80 to-slate-800/80 border-cyan-500/10">
            <CardContent className="p-4 text-center">
              <item.icon className="w-6 h-6 text-cyan-400 mx-auto mb-2" />
              <p className="text-2xl font-bold text-white">{item.value}</p>
              <p className="text-xs text-slate-400">{item.unit}</p>
              <p className="text-xs text-slate-500 mt-1">{item.parameter}</p>
              <Badge 
                variant="outline" 
                className={`mt-2 text-xs ${
                  item.status === 'optimal' || item.status === 'good' 
                    ? 'border-green-500/30 text-green-400'
                    : item.status === 'moderate'
                    ? 'border-yellow-500/30 text-yellow-400'
                    : 'border-slate-500/30 text-slate-400'
                }`}
              >
                {item.status}
              </Badge>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Hourly Forecast */}
      <Card className="bg-gradient-to-br from-slate-900/80 to-slate-800/80 border-cyan-500/20">
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2">
            <Clock className="w-5 h-5 text-cyan-400" />
            24-Hour Marine Forecast
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-4 md:grid-cols-8 gap-3">
            {hourlyForecast.map((hour, idx) => (
              <div key={idx} className="text-center p-3 rounded-xl bg-slate-800/50 border border-cyan-500/10">
                <p className="text-xs text-slate-400 mb-2">{hour.time}</p>
                <div className="mb-2">
                  {hour.condition === 'clear' && <Sun className="w-6 h-6 text-yellow-400 mx-auto" />}
                  {hour.condition === 'cloudy' && <CloudRain className="w-6 h-6 text-slate-400 mx-auto" />}
                  {hour.condition === 'rain' && <CloudRain className="w-6 h-6 text-blue-400 mx-auto" />}
                </div>
                <p className="text-lg font-semibold text-white">{hour.temp}°</p>
                <div className="mt-2 space-y-1">
                  <p className="text-xs text-cyan-400/70 flex items-center justify-center gap-1">
                    <Wind className="w-3 h-3" />
                    {hour.wind}
                  </p>
                  <p className="text-xs text-teal-400/70 flex items-center justify-center gap-1">
                    <Waves className="w-3 h-3" />
                    {hour.wave}m
                  </p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Marine Conditions Chart */}
      <Card className="bg-gradient-to-br from-slate-900/80 to-slate-800/80 border-cyan-500/20">
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-cyan-400" />
            Wind & Wave Trends
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={250}>
            <AreaChart data={hourlyForecast}>
              <defs>
                <linearGradient id="colorWind" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#22d3ee" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#22d3ee" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="colorWave" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="time" stroke="rgba(255,255,255,0.3)" fontSize={10} />
              <YAxis stroke="rgba(255,255,255,0.3)" fontSize={10} />
              <Tooltip 
                contentStyle={{ backgroundColor: 'rgba(0,0,0,0.8)', border: '1px solid rgba(34,211,238,0.3)', borderRadius: '8px' }}
                labelStyle={{ color: '#22d3ee' }}
              />
              <Area type="monotone" dataKey="wind" stroke="#22d3ee" fill="url(#colorWind)" strokeWidth={2} name="Wind (knots)" />
              <Area type="monotone" dataKey="wave" stroke="#10b981" fill="url(#colorWave)" strokeWidth={2} name="Wave (m)" />
            </AreaChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
};

// Main App Component
function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const navItems = [
    { id: 'dashboard', label: 'Live Dashboard', icon: Activity, description: 'Real-time ocean metrics' },
    { id: 'chat', label: 'AI Assistant', icon: MessageSquare, description: 'Natural language queries' },
    { id: 'tsunami', label: 'Tsunami Alert', icon: AlertTriangle, description: 'Early warning system' },
    { id: 'fishery', label: 'Fishery Advisory', icon: Fish, description: 'Catch optimization' },
    { id: 'weather', label: 'Marine Weather', icon: CloudRain, description: 'Conditions & forecast' },
  ];

  return (
    <div className="min-h-screen bg-[#020617] grid-pattern">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-slate-950/80 backdrop-blur-xl border-b border-cyan-500/20">
        <div className="flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="text-cyan-400 hover:bg-cyan-500/10"
            >
              {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </Button>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500 to-teal-600 flex items-center justify-center glow-cyan">
                <Waves className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-white">OceanAI</h1>
                <p className="text-xs text-cyan-400/70">Marine Intelligence Platform</p>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-900/50 border border-cyan-500/20">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
              <span className="text-xs text-slate-400">System Online</span>
            </div>
            <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-900/50 border border-cyan-500/20">
              <Database className="w-3 h-3 text-cyan-400" />
              <span className="text-xs text-slate-400">12.4M Records</span>
            </div>
            <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-900/50 border border-cyan-500/20">
              <Cpu className="w-3 h-3 text-cyan-400" />
              <span className="text-xs text-slate-400">AI Active</span>
            </div>
            <Avatar className="w-9 h-9 border-2 border-cyan-500/30">
              <AvatarFallback className="bg-gradient-to-br from-cyan-600 to-teal-600 text-white text-sm">
                RS
              </AvatarFallback>
            </Avatar>
          </div>
        </div>
      </header>

      {/* Sidebar */}
      <aside 
        className={`fixed left-0 top-[65px] bottom-0 z-40 bg-slate-950/90 backdrop-blur-xl border-r border-cyan-500/20 transition-all duration-300 ${
          sidebarOpen ? 'w-64' : 'w-0 overflow-hidden'
        }`}
      >
        <ScrollArea className="h-full">
          <div className="p-4 space-y-2">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all text-left ${
                  activeTab === item.id
                    ? 'bg-gradient-to-r from-cyan-600/20 to-teal-600/20 border border-cyan-500/30'
                    : 'hover:bg-slate-800/50 border border-transparent'
                }`}
              >
                <item.icon className={`w-5 h-5 ${activeTab === item.id ? 'text-cyan-400' : 'text-slate-400'}`} />
                <div className="flex-1">
                  <p className={`text-sm font-medium ${activeTab === item.id ? 'text-white' : 'text-slate-300'}`}>
                    {item.label}
                  </p>
                  <p className="text-xs text-slate-500">{item.description}</p>
                </div>
                {activeTab === item.id && <ChevronRight className="w-4 h-4 text-cyan-400" />}
              </button>
            ))}
          </div>
          <Separator className="my-4 bg-cyan-500/10" />
          <div className="px-4 pb-4">
            <div className="p-4 rounded-xl bg-gradient-to-br from-cyan-600/10 to-teal-600/10 border border-cyan-500/20">
              <div className="flex items-center gap-2 mb-2">
                <Sparkles className="w-4 h-4 text-cyan-400" />
                <span className="text-sm font-medium text-white">AI Status</span>
              </div>
              <p className="text-xs text-slate-400 mb-3">Generative models active and processing real-time data streams.</p>
              <div className="flex items-center gap-2">
                <Progress value={94} className="h-1.5 flex-1" />
                <span className="text-xs text-cyan-400">94%</span>
              </div>
            </div>
          </div>
        </ScrollArea>
      </aside>

      {/* Main Content */}
      <main 
        className={`pt-[65px] transition-all duration-300 ${
          sidebarOpen ? 'ml-64' : 'ml-0'
        }`}
      >
        <div className="p-6">
          {/* Page Title */}
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-white flex items-center gap-2">
              {navItems.find(n => n.id === activeTab)?.icon && (
                <span className="text-cyan-400">
                  {(() => {
                    const Icon = navItems.find(n => n.id === activeTab)?.icon;
                    return Icon ? <Icon className="w-6 h-6" /> : null;
                  })()}
                </span>
              )}
              {navItems.find(n => n.id === activeTab)?.label}
            </h2>
            <p className="text-slate-400 mt-1">
              {navItems.find(n => n.id === activeTab)?.description}
            </p>
          </div>

          {/* Content */}
          {activeTab === 'dashboard' && <LiveDashboard />}
          {activeTab === 'chat' && (
            <div className="h-[calc(100vh-180px)]">
              <AIChat />
            </div>
          )}
          {activeTab === 'tsunami' && <TsunamiModule />}
          {activeTab === 'fishery' && <FisheryModule />}
          {activeTab === 'weather' && <WeatherModule />}
        </div>
      </main>
    </div>
  );
}

export default App;
