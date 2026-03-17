'use client';

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { 
  Shield, AlertTriangle, Network, FileText, Settings, BarChart3, 
  Bell, User, Menu, X, Activity, Server, Lock, Wifi, WifiOff,
  TrendingUp, TrendingDown, Clock, CheckCircle, XCircle, Eye,
  Search, Filter, Download, RefreshCw, ChevronDown, ChevronRight,
  Plus, ToggleLeft, ToggleRight, AlertCircle, Zap, Globe, Database
} from 'lucide-react';
import { 
  Card, CardContent, CardDescription, CardHeader, CardTitle 
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { 
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue 
} from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Switch } from '@/components/ui/switch';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Progress } from '@/components/ui/progress';
import { 
  Dialog, DialogContent, DialogDescription, DialogFooter, 
  DialogHeader, DialogTitle, DialogTrigger 
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from '@/components/ui/chart';
import { 
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Legend, ResponsiveContainer, Area, AreaChart
} from 'recharts';
import {
    generateAlert, generateAlerts, generateDevices, generateLogs, generateRules,
  generateHourlyData, generateThreatStats, generateDashboardStats,
  type Alert, type NetworkDevice, type LogEntry, type DetectionRule,
  type Severity, type AttackType, type AlertStatus
} from '@/data/mockData';

type NavigationSection = 'dashboard' | 'alerts' | 'network' | 'logs' | 'rules' | 'reports';

const COLORS = {
  critical: '#dc2626',
  high: '#ea580c',
  medium: '#ca8a04',
  low: '#16a34a',
  online: '#16a34a',
  offline: '#dc2626',
  warning: '#ca8a04',
};

const SEVERITY_COLORS = {
  critical: 'bg-red-600',
  high: 'bg-orange-500',
  medium: 'bg-yellow-500',
  low: 'bg-green-500',
};

const SEVERITY_TEXT_COLORS = {
  critical: 'text-red-500',
  high: 'text-orange-500',
  medium: 'text-yellow-500',
  low: 'text-green-500',
};

const STATUS_COLORS = {
  new: 'bg-blue-500',
  acknowledged: 'bg-purple-500',
  investigating: 'bg-orange-500',
  resolved: 'bg-green-500',
  dismissed: 'bg-gray-500',
};

export default function IDSDashboard() {
  // Avoid hydration mismatch by generating random data after mount
  const [mounted, setMounted] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [activeSection, setActiveSection] = useState<NavigationSection>('dashboard');
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [devices, setDevices] = useState<NetworkDevice[]>([]);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [rules, setRules] = useState<DetectionRule[]>([]);
  const [hourlyData, setHourlyData] = useState<any[]>([]);
  const [threatStats, setThreatStats] = useState<any[]>([]);
  const [dashboardStats, setDashboardStats] = useState<any>({});
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null);
  const [notifications, setNotifications] = useState(3);
  
  // Filter states
  const [alertSeverityFilter, setAlertSeverityFilter] = useState<string>('all');
  const [alertTypeFilter, setAlertTypeFilter] = useState<string>('all');
  const [alertSearch, setAlertSearch] = useState('');
  const [logTypeFilter, setLogTypeFilter] = useState<string>('all');
  const [logSearch, setLogSearch] = useState('');
  const [selectedAlert, setSelectedAlert] = useState<Alert | null>(null);
  const [isNewRuleDialogOpen, setIsNewRuleDialogOpen] = useState(false);

  // Derived summaries
  const alertSummary = useMemo(() => {
    return {
      critical: alerts.filter(a => a.severity === 'critical').length,
      high: alerts.filter(a => a.severity === 'high').length,
      medium: alerts.filter(a => a.severity === 'medium').length,
      low: alerts.filter(a => a.severity === 'low').length,
    }
  }, [alerts])
  const logSummary = useMemo(() => {
    return {
      system: logs.filter(l => l.type === 'system').length,
      security: logs.filter(l => l.type === 'security').length,
      network: logs.filter(l => l.type === 'network').length,
      application: logs.filter(l => l.type === 'application').length,
      audit: logs.filter(l => l.type === 'audit').length,
    }
  }, [logs])

  // Generate initial mock data on client only
  useEffect(() => {
    setMounted(true);
    const genAlerts = generateAlerts(150);
    const genDevices = generateDevices(50);
    const genLogs = generateLogs(500);
    const genRules = generateRules(30);
    const genHourly = generateHourlyData();
    const genThreat = generateThreatStats();
    setAlerts(genAlerts);
    setDevices(genDevices);
    setLogs(genLogs);
    setRules(genRules);
    setHourlyData(genHourly);
    setThreatStats(genThreat);
    setDashboardStats(generateDashboardStats(genAlerts, genDevices));
    setLastUpdate(new Date());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Simulate real-time updates
  useEffect(() => {
    const interval = setInterval(() => {
      setAlerts(prev => {
        const newAlert = generateAlert(prev.length + 1, true);
        return [newAlert, ...prev.slice(0, 199)];
      });
      setLastUpdate(new Date());
      setDashboardStats(prev => ({
        ...prev,
        newAlerts: prev.newAlerts + (Math.random() > 0.7 ? 1 : 0),
        threatsBlocked: prev.threatsBlocked + Math.floor(Math.random() * 3),
      }));
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  // Filter alerts
  const filteredAlerts = alerts.filter(alert => {
    const matchesSeverity = alertSeverityFilter === 'all' || alert.severity === alertSeverityFilter;
    const matchesType = alertTypeFilter === 'all' || alert.attackType === alertTypeFilter;
    const matchesSearch = alertSearch === '' || 
      alert.sourceIP.includes(alertSearch) || 
      alert.destinationIP.includes(alertSearch) ||
      alert.attackType.toLowerCase().includes(alertSearch.toLowerCase());
    return matchesSeverity && matchesType && matchesSearch;
  });

  // Filter logs
  const filteredLogs = logs.filter(log => {
    const matchesType = logTypeFilter === 'all' || log.type === logTypeFilter;
    const matchesSearch = logSearch === '' ||
      log.message.toLowerCase().includes(logSearch.toLowerCase()) ||
      log.source.toLowerCase().includes(logSearch.toLowerCase());
    return matchesType && matchesSearch;
  });

  // Handle alert action
  const handleAlertAction = useCallback((alertId: string, action: AlertStatus) => {
    setAlerts(prev => prev.map(a => 
      a.id === alertId ? { ...a, status: action } : a
    ));
    setSelectedAlert(null);
  }, []);

  // Handle rule toggle
  const handleRuleToggle = useCallback((ruleId: string) => {
    setRules(prev => prev.map(r =>
      r.id === ruleId ? { ...r, enabled: !r.enabled } : r
    ));
  }, []);

  // Navigation items
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: Activity },
    { id: 'alerts', label: 'Alerts', icon: AlertTriangle, badge: dashboardStats.newAlerts },
    { id: 'network', label: 'Network', icon: Network },
    { id: 'logs', label: 'Logs', icon: FileText },
    { id: 'rules', label: 'Rules', icon: Settings },
    { id: 'reports', label: 'Reports', icon: BarChart3 },
  ];

  // Format timestamp
  const formatTime = (date: Date) => {
    return new Date(date).toLocaleTimeString('en-US', { 
      hour: '2-digit', minute: '2-digit', second: '2-digit' 
    });
  };

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
    });
  };

  // Chart config
  const chartConfig = {
    alerts: { label: 'Alerts', color: '#3b82f6' },
    critical: { label: 'Critical', color: '#dc2626' },
    high: { label: 'High', color: '#ea580c' },
    medium: { label: 'Medium', color: '#ca8a04' },
    low: { label: 'Low', color: '#16a34a' },
  };

  // Render a simple placeholder until mounted to prevent hydration mismatch
  if (!mounted) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center">
        <div className="text-slate-400">Loading dashboard…</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 h-16 bg-slate-900 border-b border-slate-800 z-50 flex items-center justify-between px-4">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="text-slate-400 hover:text-slate-100"
          >
            {sidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
          <div className="flex items-center gap-2">
            <Shield className="h-8 w-8 text-cyan-500" />
            <span className="text-xl font-bold bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
              SentricGuard
            </span>
          </div>
        </div>
        
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2 text-sm text-slate-400">
            <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
            <span>System Active</span>
          </div>
          <div className="text-sm text-slate-400">
            Last Update: {lastUpdate ? formatTime(lastUpdate) : '—'}
          </div>
          
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="relative text-slate-400 hover:text-slate-100">
                <Bell className="h-5 w-5" />
                {notifications > 0 && (
                  <span className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-red-500 text-xs flex items-center justify-center text-white">
                    {notifications}
                  </span>
                )}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-80 bg-slate-900 border-slate-800">
              <DropdownMenuLabel className="text-slate-100">Notifications</DropdownMenuLabel>
              <DropdownMenuSeparator className="bg-slate-800" />
              <div className="max-h-64 overflow-y-auto">
                <DropdownMenuItem className="flex flex-col items-start gap-1 py-3 cursor-pointer hover:bg-slate-800">
                  <div className="flex items-center gap-2">
                    <AlertCircle className="h-4 w-4 text-red-500" />
                    <span className="text-sm font-medium">New Critical Alert</span>
                  </div>
                  <span className="text-xs text-slate-400">DDoS attack detected from 192.168.1.45</span>
                </DropdownMenuItem>
                <DropdownMenuItem className="flex flex-col items-start gap-1 py-3 cursor-pointer hover:bg-slate-800">
                  <div className="flex items-center gap-2">
                    <Zap className="h-4 w-4 text-orange-500" />
                    <span className="text-sm font-medium">High Severity Alert</span>
                  </div>
                  <span className="text-xs text-slate-400">Brute force attempt blocked</span>
                </DropdownMenuItem>
                <DropdownMenuItem className="flex flex-col items-start gap-1 py-3 cursor-pointer hover:bg-slate-800">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    <span className="text-sm font-medium">System Update</span>
                  </div>
                  <span className="text-xs text-slate-400">Rules database updated successfully</span>
                </DropdownMenuItem>
              </div>
            </DropdownMenuContent>
          </DropdownMenu>
          
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="flex items-center gap-2 text-slate-400 hover:text-slate-100">
                <div className="h-8 w-8 rounded-full bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center">
                  <User className="h-4 w-4 text-white" />
                </div>
                <span className="hidden md:inline">Admin</span>
                <ChevronDown className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48 bg-slate-900 border-slate-800">
              <DropdownMenuLabel className="text-slate-100">My Account</DropdownMenuLabel>
              <DropdownMenuSeparator className="bg-slate-800" />
              <DropdownMenuItem className="cursor-pointer hover:bg-slate-800">Profile</DropdownMenuItem>
              <DropdownMenuItem className="cursor-pointer hover:bg-slate-800">Settings</DropdownMenuItem>
              <DropdownMenuItem className="cursor-pointer hover:bg-slate-800">Logout</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>

      {/* Sidebar */}
      <aside className={`fixed left-0 top-16 bottom-0 bg-slate-900 border-r border-slate-800 transition-all duration-300 z-40 ${sidebarOpen ? 'w-64' : 'w-0 -translate-x-full'}`}>
        <ScrollArea className="h-full">
          <nav className="p-4 space-y-2">
            {navItems.map((item) => (
              <Button
                key={item.id}
                variant={activeSection === item.id ? 'secondary' : 'ghost'}
                className={`w-full justify-start gap-3 ${
                  activeSection === item.id 
                    ? 'bg-cyan-600/20 text-cyan-400 hover:bg-cyan-600/30' 
                    : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800'
                }`}
                onClick={() => setActiveSection(item.id as NavigationSection)}
              >
                <item.icon className="h-5 w-5" />
                <span>{item.label}</span>
                {item.badge && item.badge > 0 && (
                  <Badge className="ml-auto bg-red-500 text-white text-xs px-2">
                    {item.badge}
                  </Badge>
                )}
              </Button>
            ))}
          </nav>
          
          <div className="p-4 mt-4">
            <Separator className="bg-slate-800" />
            <div className="mt-4 p-3 rounded-lg bg-slate-800/50 border border-slate-700">
              <div className="flex items-center gap-2 mb-2">
                <Shield className="h-4 w-4 text-cyan-500" />
                <span className="text-sm font-medium text-slate-300">System Status</span>
              </div>
              <div className="space-y-2 text-xs text-slate-400">
                <div className="flex justify-between">
                  <span>Engine</span>
                  <span className="text-green-400">Running</span>
                </div>
                <div className="flex justify-between">
                  <span>Database</span>
                  <span className="text-green-400">Connected</span>
                </div>
                <div className="flex justify-between">
                  <span>Uptime</span>
                  <span>14d 6h 32m</span>
                </div>
              </div>
            </div>
          </div>
        </ScrollArea>
      </aside>

      {/* Main Content */}
      <main className={`pt-16 min-h-screen transition-all duration-300 ${sidebarOpen ? 'ml-64' : 'ml-0'}`}>
        <div className="p-6">
          {/* Dashboard Section */}
          {activeSection === 'dashboard' && (
            <div className="space-y-6">
              {/* Project Overview */}
              <Card className="bg-slate-900 border-slate-800">
                <CardHeader>
                  <CardTitle className="text-slate-100">Project Overview</CardTitle>
                  <CardDescription className="text-slate-400">
                    Development of an Intrusion Detection System for small office networks using open‑source IDS techniques (e.g., Suricata, Snort, Zeek). This dashboard visualizes alerts, devices, logs, rules, and reports for operational monitoring.
                  </CardDescription>
                </CardHeader>
              </Card>

              {/* Stats Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <Card className="bg-slate-900 border-slate-800">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-slate-400">Total Alerts</p>
                        <p className="text-3xl font-bold text-slate-100">{alerts.length}</p>
                        <div className="flex gap-2 mt-2">
                          <span className="text-xs text-red-400">{dashboardStats.criticalAlerts || 0} critical</span>
                          <span className="text-xs text-orange-400">{dashboardStats.highAlerts || 0} high</span>
                        </div>
                      </div>
                      <div className="h-12 w-12 rounded-lg bg-red-500/20 flex items-center justify-center">
                        <AlertTriangle className="h-6 w-6 text-red-500" />
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-slate-900 border-slate-800">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-slate-400">Network Status</p>
                        <p className="text-3xl font-bold text-slate-100">{dashboardStats.onlineDevices || 0}</p>
                        <div className="flex gap-2 mt-2">
                          <span className="text-xs text-green-400">online</span>
                          <span className="text-xs text-red-400">{dashboardStats.offlineDevices || 0} offline</span>
                        </div>
                      </div>
                      <div className="h-12 w-12 rounded-lg bg-cyan-500/20 flex items-center justify-center">
                        <Network className="h-6 w-6 text-cyan-500" />
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-slate-900 border-slate-800">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-slate-400">Threats Blocked</p>
                        <p className="text-3xl font-bold text-slate-100">{dashboardStats.threatsBlocked || 0}</p>
                        <div className="flex items-center gap-1 mt-2">
                          <TrendingUp className="h-3 w-3 text-green-400" />
                          <span className="text-xs text-green-400">+12% from yesterday</span>
                        </div>
                      </div>
                      <div className="h-12 w-12 rounded-lg bg-green-500/20 flex items-center justify-center">
                        <Lock className="h-6 w-6 text-green-500" />
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-slate-900 border-slate-800">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-slate-400">System Health</p>
                        <p className="text-3xl font-bold text-slate-100">{dashboardStats.systemHealth || 0}%</p>
                        <Progress value={dashboardStats.systemHealth || 0} className="mt-2 h-2" />
                      </div>
                      <div className="h-12 w-12 rounded-lg bg-purple-500/20 flex items-center justify-center">
                        <Activity className="h-6 w-6 text-purple-500" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Charts Row */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Alert Trend Chart */}
                <Card className="bg-slate-900 border-slate-800">
                  <CardHeader>
                    <CardTitle className="text-slate-100">Alert Trends (24h)</CardTitle>
                    <CardDescription className="text-slate-400">Hourly alert distribution</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ChartContainer config={chartConfig} className="h-64">
                      <AreaChart data={hourlyData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                        <XAxis dataKey="hour" stroke="#64748b" fontSize={12} />
                        <YAxis stroke="#64748b" fontSize={12} />
                        <ChartTooltip content={<ChartTooltipContent />} />
                        <Area type="monotone" dataKey="alerts" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.3} />
                      </AreaChart>
                    </ChartContainer>
                  </CardContent>
                </Card>

                {/* Alerts by Severity Pie Chart */}
                <Card className="bg-slate-900 border-slate-800">
                  <CardHeader>
                    <CardTitle className="text-slate-100">Alert Severity Distribution</CardTitle>
                    <CardDescription className="text-slate-400">Current alert breakdown</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ChartContainer config={chartConfig} className="h-64">
                      <PieChart>
                        <Pie
                          data={[
                            { name: 'Critical', value: dashboardStats.criticalAlerts || 0, fill: '#dc2626' },
                            { name: 'High', value: dashboardStats.highAlerts || 0, fill: '#ea580c' },
                            { name: 'Medium', value: dashboardStats.mediumAlerts || 0, fill: '#ca8a04' },
                            { name: 'Low', value: dashboardStats.lowAlerts || 0, fill: '#16a34a' },
                          ]}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={80}
                          dataKey="value"
                          label={({ name, value }) => `${name}: ${value}`}
                        />
                        <ChartTooltip content={<ChartTooltipContent />} />
                      </PieChart>
                    </ChartContainer>
                  </CardContent>
                </Card>
              </div>

              {/* Alerts by Type Bar Chart */}
              <Card className="bg-slate-900 border-slate-800">
                <CardHeader>
                  <CardTitle className="text-slate-100">Alerts by Attack Type</CardTitle>
                  <CardDescription className="text-slate-400">Distribution across attack categories</CardDescription>
                </CardHeader>
                <CardContent>
                  <ChartContainer config={chartConfig} className="h-72">
                    <BarChart data={threatStats.slice(0, 8)}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                      <XAxis dataKey="type" stroke="#64748b" fontSize={10} angle={-45} textAnchor="end" height={80} />
                      <YAxis stroke="#64748b" fontSize={12} />
                      <ChartTooltip content={<ChartTooltipContent />} />
                      <Bar dataKey="count" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ChartContainer>
                </CardContent>
              </Card>

              {/* Live Alert Feed */}
              <Card className="bg-slate-900 border-slate-800">
                <CardHeader className="flex flex-row items-center justify-between">
                  <div>
                    <CardTitle className="text-slate-100 flex items-center gap-2">
                      <div className="h-2 w-2 rounded-full bg-red-500 animate-pulse" />
                      Live Alert Feed
                    </CardTitle>
                    <CardDescription className="text-slate-400">Real-time intrusion alerts</CardDescription>
                  </div>
                  <Button variant="outline" size="sm" className="border-slate-700 text-slate-300">
                    <RefreshCw className="h-4 w-4 mr-2" />
                    Refresh
                  </Button>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="h-96">
                    <div className="space-y-2">
                      {alerts.slice(0, 20).map((alert) => (
                        <div
                          key={alert.id}
                          className={`p-3 rounded-lg border cursor-pointer transition-colors hover:bg-slate-800 ${
                            alert.severity === 'critical' ? 'border-red-500/50 bg-red-500/10' :
                            alert.severity === 'high' ? 'border-orange-500/50 bg-orange-500/10' :
                            alert.severity === 'medium' ? 'border-yellow-500/50 bg-yellow-500/10' :
                            'border-green-500/50 bg-green-500/10'
                          }`}
                          onClick={() => setSelectedAlert(alert)}
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <div className={`h-2 w-2 rounded-full ${SEVERITY_COLORS[alert.severity]}`} />
                              <span className="font-medium text-slate-100">{alert.attackType}</span>
                              <Badge variant="outline" className={`text-xs ${
                                alert.severity === 'critical' ? 'border-red-500 text-red-400' :
                                alert.severity === 'high' ? 'border-orange-500 text-orange-400' :
                                alert.severity === 'medium' ? 'border-yellow-500 text-yellow-400' :
                                'border-green-500 text-green-400'
                              }`}>
                                {alert.severity.toUpperCase()}
                              </Badge>
                            </div>
                            <span className="text-xs text-slate-400">{formatDate(alert.timestamp)}</span>
                          </div>
                          <div className="mt-2 flex items-center gap-4 text-xs text-slate-400">
                            <span>From: {alert.sourceIP}:{alert.sourcePort}</span>
                            <span>To: {alert.destinationIP}:{alert.destinationPort}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                </CardContent>
              </Card>

              {/* Network Overview */}
              <Card className="bg-slate-900 border-slate-800">
                <CardHeader>
                  <CardTitle className="text-slate-100">Network Overview</CardTitle>
                  <CardDescription className="text-slate-400">Device status by segment</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                    {['DMZ', 'Internal', 'Guest Network', 'Production', 'Development', 'Management'].map((segment) => {
                      const segmentDevices = devices.filter(d => d.segment === segment);
                      const online = segmentDevices.filter(d => d.status === 'online').length;
                      const total = segmentDevices.length;
                      return (
                        <div key={segment} className="p-4 rounded-lg bg-slate-800/50 border border-slate-700">
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-sm font-medium text-slate-300">{segment}</span>
                            {online === total ? (
                              <Wifi className="h-4 w-4 text-green-400" />
                            ) : (
                              <WifiOff className="h-4 w-4 text-orange-400" />
                            )}
                          </div>
                          <div className="text-2xl font-bold text-slate-100">{online}/{total}</div>
                          <Progress value={(online / (total || 1)) * 100} className="mt-2 h-1.5" />
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Alerts Section */}
          {activeSection === 'alerts' && (
            <div className="space-y-6">
              {/* Alert Summary */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Card className="bg-slate-900 border-slate-800">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-slate-400">Critical</span>
                      <Badge className="bg-red-600">CRITICAL</Badge>
                    </div>
                    <p className="mt-2 text-3xl font-bold text-slate-100">{alertSummary.critical}</p>
                  </CardContent>
                </Card>
                <Card className="bg-slate-900 border-slate-800">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-slate-400">High</span>
                      <Badge className="bg-orange-500">HIGH</Badge>
                    </div>
                    <p className="mt-2 text-3xl font-bold text-slate-100">{alertSummary.high}</p>
                  </CardContent>
                </Card>
                <Card className="bg-slate-900 border-slate-800">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-slate-400">Medium</span>
                      <Badge className="bg-yellow-500 text-black">MEDIUM</Badge>
                    </div>
                    <p className="mt-2 text-3xl font-bold text-slate-100">{alertSummary.medium}</p>
                  </CardContent>
                </Card>
                <Card className="bg-slate-900 border-slate-800">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-slate-400">Low</span>
                      <Badge className="bg-green-600">LOW</Badge>
                    </div>
                    <p className="mt-2 text-3xl font-bold text-slate-100">{alertSummary.low}</p>
                  </CardContent>
                </Card>
              </div>

              <Card className="bg-slate-900 border-slate-800">
                <CardHeader>
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                      <CardTitle className="text-slate-100">Alert Management</CardTitle>
                      <CardDescription className="text-slate-400">View and manage all intrusion alerts</CardDescription>
                    </div>
                    <div className="flex flex-wrap gap-3">
                      <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                        <Input
                          placeholder="Search alerts..."
                          value={alertSearch}
                          onChange={(e) => setAlertSearch(e.target.value)}
                          className="pl-9 w-48 bg-slate-800 border-slate-700 text-slate-100"
                        />
                      </div>
                      <Select value={alertSeverityFilter} onValueChange={setAlertSeverityFilter}>
                        <SelectTrigger className="w-32 bg-slate-800 border-slate-700 text-slate-100">
                          <SelectValue placeholder="Severity" />
                        </SelectTrigger>
                        <SelectContent className="bg-slate-800 border-slate-700">
                          <SelectItem value="all">All Severity</SelectItem>
                          <SelectItem value="critical">Critical</SelectItem>
                          <SelectItem value="high">High</SelectItem>
                          <SelectItem value="medium">Medium</SelectItem>
                          <SelectItem value="low">Low</SelectItem>
                        </SelectContent>
                      </Select>
                      <Select value={alertTypeFilter} onValueChange={setAlertTypeFilter}>
                        <SelectTrigger className="w-36 bg-slate-800 border-slate-700 text-slate-100">
                          <SelectValue placeholder="Type" />
                        </SelectTrigger>
                        <SelectContent className="bg-slate-800 border-slate-700">
                          <SelectItem value="all">All Types</SelectItem>
                          <SelectItem value="DDoS">DDoS</SelectItem>
                          <SelectItem value="Port Scan">Port Scan</SelectItem>
                          <SelectItem value="SQL Injection">SQL Injection</SelectItem>
                          <SelectItem value="XSS">XSS</SelectItem>
                          <SelectItem value="Brute Force">Brute Force</SelectItem>
                          <SelectItem value="Malware">Malware</SelectItem>
                          <SelectItem value="Phishing">Phishing</SelectItem>
                        </SelectContent>
                      </Select>
                      <Button variant="outline" size="sm" className="border-slate-700 text-slate-300">
                        <Download className="h-4 w-4 mr-2" />
                        Export
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="rounded-lg border border-slate-700 overflow-hidden">
                    <Table>
                      <TableHeader>
                        <TableRow className="bg-slate-800 hover:bg-slate-800">
                          <TableHead className="text-slate-400">ID</TableHead>
                          <TableHead className="text-slate-400">Timestamp</TableHead>
                          <TableHead className="text-slate-400">Severity</TableHead>
                          <TableHead className="text-slate-400">Attack Type</TableHead>
                          <TableHead className="text-slate-400">Source IP</TableHead>
                          <TableHead className="text-slate-400">Destination</TableHead>
                          <TableHead className="text-slate-400">Status</TableHead>
                          <TableHead className="text-slate-400">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {filteredAlerts.slice(0, 50).map((alert) => (
                          <TableRow key={alert.id} className="border-slate-700 hover:bg-slate-800/50">
                            <TableCell className="font-mono text-sm text-slate-300">{alert.id}</TableCell>
                            <TableCell className="text-slate-300">{formatDate(alert.timestamp)}</TableCell>
                            <TableCell>
                              <Badge className={`${SEVERITY_COLORS[alert.severity]} text-white`}>
                                {alert.severity.toUpperCase()}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-slate-300">{alert.attackType}</TableCell>
                            <TableCell className="font-mono text-sm text-cyan-400">{alert.sourceIP}</TableCell>
                            <TableCell className="font-mono text-sm text-cyan-400">{alert.destinationIP}</TableCell>
                            <TableCell>
                              <Badge variant="outline" className={`${STATUS_COLORS[alert.status]} text-white border-0`}>
                                {alert.status}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button variant="ghost" size="sm" className="text-slate-400 hover:text-slate-100">
                                    Actions <ChevronDown className="h-4 w-4 ml-1" />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent className="bg-slate-800 border-slate-700">
                                  <DropdownMenuItem className="cursor-pointer hover:bg-slate-700" onClick={() => setSelectedAlert(alert)}>
                                    <Eye className="h-4 w-4 mr-2" />
                                    View Details
                                  </DropdownMenuItem>
                                  <DropdownMenuItem className="cursor-pointer hover:bg-slate-700" onClick={() => handleAlertAction(alert.id, 'acknowledged')}>
                                    <CheckCircle className="h-4 w-4 mr-2" />
                                    Acknowledge
                                  </DropdownMenuItem>
                                  <DropdownMenuItem className="cursor-pointer hover:bg-slate-700" onClick={() => handleAlertAction(alert.id, 'investigating')}>
                                    <Search className="h-4 w-4 mr-2" />
                                    Investigate
                                  </DropdownMenuItem>
                                  <DropdownMenuItem className="cursor-pointer hover:bg-slate-700" onClick={() => handleAlertAction(alert.id, 'resolved')}>
                                    <CheckCircle className="h-4 w-4 mr-2 text-green-400" />
                                    Resolve
                                  </DropdownMenuItem>
                                  <DropdownMenuItem className="cursor-pointer hover:bg-slate-700" onClick={() => handleAlertAction(alert.id, 'dismissed')}>
                                    <XCircle className="h-4 w-4 mr-2 text-red-400" />
                                    Dismiss
                                  </DropdownMenuItem>
                                </DropdownMenuContent>
                              </DropdownMenu>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Network Section */}
          {activeSection === 'network' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <Card className="bg-slate-900 border-slate-800">
                  <CardContent className="p-6">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-lg bg-green-500/20 flex items-center justify-center">
                        <Server className="h-5 w-5 text-green-500" />
                      </div>
                      <div>
                        <p className="text-2xl font-bold text-slate-100">{dashboardStats.onlineDevices}</p>
                        <p className="text-sm text-slate-400">Online Devices</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
                <Card className="bg-slate-900 border-slate-800">
                  <CardContent className="p-6">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-lg bg-red-500/20 flex items-center justify-center">
                        <WifiOff className="h-5 w-5 text-red-500" />
                      </div>
                      <div>
                        <p className="text-2xl font-bold text-slate-100">{dashboardStats.offlineDevices}</p>
                        <p className="text-sm text-slate-400">Offline Devices</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
                <Card className="bg-slate-900 border-slate-800">
                  <CardContent className="p-6">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-lg bg-yellow-500/20 flex items-center justify-center">
                        <AlertTriangle className="h-5 w-5 text-yellow-500" />
                      </div>
                      <div>
                        <p className="text-2xl font-bold text-slate-100">{dashboardStats.warningDevices}</p>
                        <p className="text-sm text-slate-400">Warning</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
                <Card className="bg-slate-900 border-slate-800">
                  <CardContent className="p-6">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-lg bg-red-500/20 flex items-center justify-center">
                        <AlertCircle className="h-5 w-5 text-red-500" />
                      </div>
                      <div>
                        <p className="text-2xl font-bold text-slate-100">{dashboardStats.criticalDevices}</p>
                        <p className="text-sm text-slate-400">Critical</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Network Map */}
              <Card className="bg-slate-900 border-slate-800">
                <CardHeader>
                  <CardTitle className="text-slate-100">Network Topology</CardTitle>
                  <CardDescription className="text-slate-400">Visual representation of network segments</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="relative h-64 bg-slate-800/50 rounded-lg border border-slate-700 overflow-hidden">
                    {/* Network segments visualization */}
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="grid grid-cols-3 gap-8 p-8">
                        {['DMZ', 'Production', 'Internal', 'Guest Network', 'Development', 'Management'].map((segment, idx) => {
                          const segmentDevices = devices.filter(d => d.segment === segment);
                          const status = segmentDevices.filter(d => d.status === 'online').length / (segmentDevices.length || 1);
                          return (
                            <div key={segment} className="flex flex-col items-center gap-2">
                              <div className={`h-16 w-16 rounded-lg border-2 flex items-center justify-center ${
                                status > 0.8 ? 'border-green-500 bg-green-500/20' :
                                status > 0.5 ? 'border-yellow-500 bg-yellow-500/20' :
                                'border-red-500 bg-red-500/20'
                              }`}>
                                <Globe className={`h-8 w-8 ${
                                  status > 0.8 ? 'text-green-500' :
                                  status > 0.5 ? 'text-yellow-500' :
                                  'text-red-500'
                                }`} />
                              </div>
                              <span className="text-xs text-slate-300">{segment}</span>
                              <span className="text-xs text-slate-500">{segmentDevices.length} devices</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                    {/* Connection lines */}
                    <svg className="absolute inset-0 pointer-events-none" style={{ zIndex: 0 }}>
                      <line x1="50%" y1="50%" x2="20%" y2="25%" stroke="#334155" strokeWidth="2" strokeDasharray="4" />
                      <line x1="50%" y1="50%" x2="50%" y2="25%" stroke="#334155" strokeWidth="2" strokeDasharray="4" />
                      <line x1="50%" y1="50%" x2="80%" y2="25%" stroke="#334155" strokeWidth="2" strokeDasharray="4" />
                      <line x1="50%" y1="50%" x2="20%" y2="75%" stroke="#334155" strokeWidth="2" strokeDasharray="4" />
                      <line x1="50%" y1="50%" x2="50%" y2="75%" stroke="#334155" strokeWidth="2" strokeDasharray="4" />
                      <line x1="50%" y1="50%" x2="80%" y2="75%" stroke="#334155" strokeWidth="2" strokeDasharray="4" />
                    </svg>
                  </div>
                </CardContent>
              </Card>

              {/* Device List */}
              <Card className="bg-slate-900 border-slate-800">
                <CardHeader>
                  <CardTitle className="text-slate-100">Monitored Devices</CardTitle>
                  <CardDescription className="text-slate-400">Complete list of network devices</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="rounded-lg border border-slate-700 overflow-hidden">
                    <Table>
                      <TableHeader>
                        <TableRow className="bg-slate-800 hover:bg-slate-800">
                          <TableHead className="text-slate-400">Name</TableHead>
                          <TableHead className="text-slate-400">Type</TableHead>
                          <TableHead className="text-slate-400">IP Address</TableHead>
                          <TableHead className="text-slate-400">MAC Address</TableHead>
                          <TableHead className="text-slate-400">Segment</TableHead>
                          <TableHead className="text-slate-400">Status</TableHead>
                          <TableHead className="text-slate-400">Alerts</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {devices.slice(0, 20).map((device) => (
                          <TableRow key={device.id} className="border-slate-700 hover:bg-slate-800/50">
                            <TableCell className="font-medium text-slate-100">{device.name}</TableCell>
                            <TableCell className="text-slate-300 capitalize">{device.type}</TableCell>
                            <TableCell className="font-mono text-sm text-cyan-400">{device.ip}</TableCell>
                            <TableCell className="font-mono text-sm text-slate-400">{device.mac}</TableCell>
                            <TableCell className="text-slate-300">{device.segment}</TableCell>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                <div className={`h-2 w-2 rounded-full ${
                                  device.status === 'online' ? 'bg-green-500' :
                                  device.status === 'offline' ? 'bg-red-500' :
                                  device.status === 'warning' ? 'bg-yellow-500' :
                                  'bg-red-600 animate-pulse'
                                }`} />
                                <span className={`capitalize ${
                                  device.status === 'online' ? 'text-green-400' :
                                  device.status === 'offline' ? 'text-red-400' :
                                  device.status === 'warning' ? 'text-yellow-400' :
                                  'text-red-500'
                                }`}>{device.status}</span>
                              </div>
                            </TableCell>
                            <TableCell>
                              {device.alerts > 0 ? (
                                <Badge className="bg-red-500 text-white">{device.alerts}</Badge>
                              ) : (
                                <span className="text-slate-500">0</span>
                              )}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Logs Section */}
          {activeSection === 'logs' && (
            <div className="space-y-6">
              {/* Log Summary */}
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                {[
                  { label: 'System', key: 'system' as const },
                  { label: 'Security', key: 'security' as const },
                  { label: 'Network', key: 'network' as const },
                  { label: 'Application', key: 'application' as const },
                  { label: 'Audit', key: 'audit' as const },
                ].map(item => (
                  <Card key={item.key} className="bg-slate-900 border-slate-800">
                    <CardContent className="p-4">
                      <span className="text-sm text-slate-400">{item.label}</span>
                      <p className="mt-2 text-3xl font-bold text-slate-100">{logSummary[item.key]}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>

              <Card className="bg-slate-900 border-slate-800">
                <CardHeader>
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                      <CardTitle className="text-slate-100">Log Analysis</CardTitle>
                      <CardDescription className="text-slate-400">Search and analyze system logs</CardDescription>
                    </div>
                    <div className="flex flex-wrap gap-3">
                      <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                        <Input
                          placeholder="Search logs..."
                          value={logSearch}
                          onChange={(e) => setLogSearch(e.target.value)}
                          className="pl-9 w-64 bg-slate-800 border-slate-700 text-slate-100"
                        />
                      </div>
                      <Select value={logTypeFilter} onValueChange={setLogTypeFilter}>
                        <SelectTrigger className="w-36 bg-slate-800 border-slate-700 text-slate-100">
                          <SelectValue placeholder="Log Type" />
                        </SelectTrigger>
                        <SelectContent className="bg-slate-800 border-slate-700">
                          <SelectItem value="all">All Types</SelectItem>
                          <SelectItem value="system">System</SelectItem>
                          <SelectItem value="security">Security</SelectItem>
                          <SelectItem value="network">Network</SelectItem>
                          <SelectItem value="application">Application</SelectItem>
                          <SelectItem value="audit">Audit</SelectItem>
                        </SelectContent>
                      </Select>
                      <Button variant="outline" size="sm" className="border-slate-700 text-slate-300">
                        <Download className="h-4 w-4 mr-2" />
                        Export Logs
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="h-[600px]">
                    <div className="space-y-2">
                      {filteredLogs.slice(0, 100).map((log) => (
                        <div
                          key={log.id}
                          className="p-3 rounded-lg bg-slate-800/50 border border-slate-700 hover:bg-slate-800 transition-colors"
                        >
                          <div className="flex items-center justify-between mb-1">
                            <div className="flex items-center gap-3">
                              <Badge variant="outline" className={`text-xs ${
                                log.severity === 'critical' ? 'border-red-500 text-red-400' :
                                log.severity === 'high' ? 'border-orange-500 text-orange-400' :
                                log.severity === 'medium' ? 'border-yellow-500 text-yellow-400' :
                                'border-green-500 text-green-400'
                              }`}>
                                {log.type.toUpperCase()}
                              </Badge>
                              <span className={`text-xs uppercase ${SEVERITY_TEXT_COLORS[log.severity]}`}>
                                {log.severity}
                              </span>
                            </div>
                            <span className="text-xs text-slate-400">{formatDate(log.timestamp)}</span>
                          </div>
                          <p className="text-sm text-slate-300">{log.message}</p>
                          <div className="mt-1 flex items-center gap-2 text-xs text-slate-500">
                            <span>Source: {log.source}</span>
                            <span>•</span>
                            <span>{log.id}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Rules Section */}
          {activeSection === 'rules' && (
            <div className="space-y-6">
              <Card className="bg-slate-900 border-slate-800">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-slate-100">Detection Rules</CardTitle>
                      <CardDescription className="text-slate-400">Configure intrusion detection rules</CardDescription>
                    </div>
                    <Dialog open={isNewRuleDialogOpen} onOpenChange={setIsNewRuleDialogOpen}>
                      <DialogTrigger asChild>
                        <Button className="bg-cyan-600 hover:bg-cyan-700">
                          <Plus className="h-4 w-4 mr-2" />
                          Add Rule
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="bg-slate-900 border-slate-800 text-slate-100">
                        <DialogHeader>
                          <DialogTitle>Create New Detection Rule</DialogTitle>
                          <DialogDescription className="text-slate-400">
                            Configure a new rule for detecting intrusions
                          </DialogDescription>
                        </DialogHeader>
                        <div className="grid gap-4 py-4">
                          <div className="grid gap-2">
                            <Label htmlFor="name">Rule Name</Label>
                            <Input id="name" placeholder="e.g., DDoS_Volume_Check" className="bg-slate-800 border-slate-700" />
                          </div>
                          <div className="grid gap-2">
                            <Label htmlFor="type">Attack Type</Label>
                            <Select>
                              <SelectTrigger className="bg-slate-800 border-slate-700">
                                <SelectValue placeholder="Select attack type" />
                              </SelectTrigger>
                              <SelectContent className="bg-slate-800 border-slate-700">
                                <SelectItem value="ddos">DDoS</SelectItem>
                                <SelectItem value="portscan">Port Scan</SelectItem>
                                <SelectItem value="sqli">SQL Injection</SelectItem>
                                <SelectItem value="xss">XSS</SelectItem>
                                <SelectItem value="bruteforce">Brute Force</SelectItem>
                                <SelectItem value="malware">Malware</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          <div className="grid gap-2">
                            <Label htmlFor="severity">Severity</Label>
                            <Select>
                              <SelectTrigger className="bg-slate-800 border-slate-700">
                                <SelectValue placeholder="Select severity" />
                              </SelectTrigger>
                              <SelectContent className="bg-slate-800 border-slate-700">
                                <SelectItem value="critical">Critical</SelectItem>
                                <SelectItem value="high">High</SelectItem>
                                <SelectItem value="medium">Medium</SelectItem>
                                <SelectItem value="low">Low</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          <div className="grid gap-2">
                            <Label htmlFor="conditions">Conditions</Label>
                            <Textarea 
                              id="conditions" 
                              placeholder="match:ddos;threshold:1000;window:5m" 
                              className="bg-slate-800 border-slate-700"
                            />
                          </div>
                          <div className="grid gap-2">
                            <Label htmlFor="description">Description</Label>
                            <Textarea 
                              id="description" 
                              placeholder="Describe what this rule detects..." 
                              className="bg-slate-800 border-slate-700"
                            />
                          </div>
                        </div>
                        <DialogFooter>
                          <Button variant="outline" onClick={() => setIsNewRuleDialogOpen(false)} className="border-slate-700 text-slate-300">
                            Cancel
                          </Button>
                          <Button className="bg-cyan-600 hover:bg-cyan-700" onClick={() => setIsNewRuleDialogOpen(false)}>
                            Create Rule
                          </Button>
                        </DialogFooter>
                      </DialogContent>
                    </Dialog>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="rounded-lg border border-slate-700 overflow-hidden">
                    <Table>
                      <TableHeader>
                        <TableRow className="bg-slate-800 hover:bg-slate-800">
                          <TableHead className="text-slate-400">Status</TableHead>
                          <TableHead className="text-slate-400">Rule Name</TableHead>
                          <TableHead className="text-slate-400">Attack Type</TableHead>
                          <TableHead className="text-slate-400">Severity</TableHead>
                          <TableHead className="text-slate-400">Triggers</TableHead>
                          <TableHead className="text-slate-400">Last Triggered</TableHead>
                          <TableHead className="text-slate-400">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {rules.map((rule) => (
                          <TableRow key={rule.id} className="border-slate-700 hover:bg-slate-800/50">
                            <TableCell>
                              <Switch
                                checked={rule.enabled}
                                onCheckedChange={() => handleRuleToggle(rule.id)}
                              />
                            </TableCell>
                            <TableCell className="font-mono text-sm text-slate-100">{rule.name}</TableCell>
                            <TableCell className="text-slate-300">{rule.attackType}</TableCell>
                            <TableCell>
                              <Badge className={`${SEVERITY_COLORS[rule.severity]} text-white`}>
                                {rule.severity.toUpperCase()}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-slate-300">{rule.triggerCount}</TableCell>
                            <TableCell className="text-slate-400">
                              {rule.lastTriggered ? formatDate(rule.lastTriggered) : 'Never'}
                            </TableCell>
                            <TableCell>
                              <Button variant="ghost" size="sm" className="text-slate-400 hover:text-slate-100">
                                <Settings className="h-4 w-4" />
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Reports Section */}
          {activeSection === 'reports' && (
            <div className="space-y-6">
              {/* Project Context */}
              <Card className="bg-slate-900 border-slate-800">
                <CardHeader>
                  <CardTitle className="text-slate-100">Research Context</CardTitle>
                  <CardDescription className="text-slate-400">
                    This system targets small office networks, leveraging open‑source IDS stacks to detect and report intrusions. Use the report generators to create summaries for stakeholders and technical teams.
                  </CardDescription>
                </CardHeader>
              </Card>

              {/* Summary Stats */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <Card className="bg-slate-900 border-slate-800">
                  <CardContent className="p-6">
                    <div className="flex items-center gap-3">
                      <Database className="h-8 w-8 text-cyan-500" />
                      <div>
                        <p className="text-2xl font-bold text-slate-100">{alerts.length}</p>
                        <p className="text-sm text-slate-400">Total Alerts (7d)</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
                <Card className="bg-slate-900 border-slate-800">
                  <CardContent className="p-6">
                    <div className="flex items-center gap-3">
                      <Lock className="h-8 w-8 text-green-500" />
                      <div>
                        <p className="text-2xl font-bold text-slate-100">{dashboardStats.threatsBlocked}</p>
                        <p className="text-sm text-slate-400">Threats Blocked</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
                <Card className="bg-slate-900 border-slate-800">
                  <CardContent className="p-6">
                    <div className="flex items-center gap-3">
                      <Network className="h-8 w-8 text-purple-500" />
                      <div>
                        <p className="text-2xl font-bold text-slate-100">{devices.length}</p>
                        <p className="text-sm text-slate-400">Devices Monitored</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
                <Card className="bg-slate-900 border-slate-800">
                  <CardContent className="p-6">
                    <div className="flex items-center gap-3">
                      <Settings className="h-8 w-8 text-orange-500" />
                      <div>
                        <p className="text-2xl font-bold text-slate-100">{rules.filter(r => r.enabled).length}</p>
                        <p className="text-sm text-slate-400">Active Rules</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Report Generation */}
              <Card className="bg-slate-900 border-slate-800">
                <CardHeader>
                  <CardTitle className="text-slate-100">Generate Reports</CardTitle>
                  <CardDescription className="text-slate-400">Create and export security reports</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="p-4 rounded-lg bg-slate-800/50 border border-slate-700 hover:bg-slate-800 transition-colors cursor-pointer">
                      <div className="flex items-center gap-3 mb-3">
                        <FileText className="h-6 w-6 text-cyan-500" />
                        <span className="font-medium text-slate-100">Executive Summary</span>
                      </div>
                      <p className="text-sm text-slate-400 mb-3">High-level overview of security posture and key metrics</p>
                      <Button size="sm" variant="outline" className="w-full border-slate-600 text-slate-300">
                        Generate
                      </Button>
                    </div>
                    <div className="p-4 rounded-lg bg-slate-800/50 border border-slate-700 hover:bg-slate-800 transition-colors cursor-pointer">
                      <div className="flex items-center gap-3 mb-3">
                        <AlertTriangle className="h-6 w-6 text-orange-500" />
                        <span className="font-medium text-slate-100">Threat Analysis</span>
                      </div>
                      <p className="text-sm text-slate-400 mb-3">Detailed breakdown of detected threats and attack patterns</p>
                      <Button size="sm" variant="outline" className="w-full border-slate-600 text-slate-300">
                        Generate
                      </Button>
                    </div>
                    <div className="p-4 rounded-lg bg-slate-800/50 border border-slate-700 hover:bg-slate-800 transition-colors cursor-pointer">
                      <div className="flex items-center gap-3 mb-3">
                        <Activity className="h-6 w-6 text-green-500" />
                        <span className="font-medium text-slate-100">System Performance</span>
                      </div>
                      <p className="text-sm text-slate-400 mb-3">Network health, device status, and performance metrics</p>
                      <Button size="sm" variant="outline" className="w-full border-slate-600 text-slate-300">
                        Generate
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Top Threats */}
              <Card className="bg-slate-900 border-slate-800">
                <CardHeader>
                  <CardTitle className="text-slate-100">Top Threat Categories</CardTitle>
                  <CardDescription className="text-slate-400">Most frequent attack types detected</CardDescription>
                </CardHeader>
                <CardContent>
                  <ChartContainer config={chartConfig} className="h-72">
                    <BarChart data={threatStats} layout="vertical">
                      <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                      <XAxis type="number" stroke="#64748b" fontSize={12} />
                      <YAxis dataKey="type" type="category" stroke="#64748b" fontSize={10} width={100} />
                      <ChartTooltip content={<ChartTooltipContent />} />
                      <Bar dataKey="count" fill="#3b82f6" radius={[0, 4, 4, 0]} />
                    </BarChart>
                  </ChartContainer>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </main>

      {/* Alert Detail Dialog */}
      <Dialog open={!!selectedAlert} onOpenChange={() => setSelectedAlert(null)}>
        <DialogContent className="bg-slate-900 border-slate-800 text-slate-100 max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <AlertTriangle className={`h-5 w-5 ${SEVERITY_TEXT_COLORS[selectedAlert?.severity || 'medium']}`} />
              Alert Details - {selectedAlert?.id}
            </DialogTitle>
          </DialogHeader>
          {selectedAlert && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-slate-400">Attack Type</Label>
                  <p className="text-slate-100 font-medium">{selectedAlert.attackType}</p>
                </div>
                <div>
                  <Label className="text-slate-400">Severity</Label>
                  <Badge className={`${SEVERITY_COLORS[selectedAlert.severity]} text-white`}>
                    {selectedAlert.severity.toUpperCase()}
                  </Badge>
                </div>
                <div>
                  <Label className="text-slate-400">Source IP</Label>
                  <p className="text-cyan-400 font-mono">{selectedAlert.sourceIP}:{selectedAlert.sourcePort}</p>
                </div>
                <div>
                  <Label className="text-slate-400">Destination IP</Label>
                  <p className="text-cyan-400 font-mono">{selectedAlert.destinationIP}:{selectedAlert.destinationPort}</p>
                </div>
                <div>
                  <Label className="text-slate-400">Protocol</Label>
                  <p className="text-slate-100">{selectedAlert.protocol}</p>
                </div>
                <div>
                  <Label className="text-slate-400">Status</Label>
                  <Badge variant="outline" className={`${STATUS_COLORS[selectedAlert.status]} text-white border-0`}>
                    {selectedAlert.status}
                  </Badge>
                </div>
                <div>
                  <Label className="text-slate-400">Timestamp</Label>
                  <p className="text-slate-100">{formatDate(selectedAlert.timestamp)}</p>
                </div>
                <div>
                  <Label className="text-slate-400">Rule ID</Label>
                  <p className="text-slate-100 font-mono">{selectedAlert.ruleId}</p>
                </div>
              </div>
              <div>
                <Label className="text-slate-400">Description</Label>
                <p className="text-slate-100 mt-1">{selectedAlert.description}</p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-slate-400">Packet Count</Label>
                  <p className="text-slate-100">{selectedAlert.packetCount.toLocaleString()}</p>
                </div>
                <div>
                  <Label className="text-slate-400">Bytes Transferred</Label>
                  <p className="text-slate-100">{(selectedAlert.bytesTransferred / 1024).toFixed(2)} KB</p>
                </div>
              </div>
              <DialogFooter className="flex gap-2">
                <Button variant="outline" onClick={() => setSelectedAlert(null)} className="border-slate-700 text-slate-300">
                  Close
                </Button>
                <Button onClick={() => handleAlertAction(selectedAlert.id, 'acknowledged')} className="bg-purple-600 hover:bg-purple-700">
                  Acknowledge
                </Button>
                <Button onClick={() => handleAlertAction(selectedAlert.id, 'investigating')} className="bg-orange-600 hover:bg-orange-700">
                  Investigate
                </Button>
              </DialogFooter>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
