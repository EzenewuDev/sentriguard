// Mock Data Generator for IDS Monitoring Dashboard

export type Severity = 'critical' | 'high' | 'medium' | 'low';
export type AttackType = 'DDoS' | 'Port Scan' | 'SQL Injection' | 'XSS' | 'Brute Force' | 'Malware' | 'Phishing' | 'DNS Tunneling' | 'Data Exfiltration' | 'Ransomware';
export type AlertStatus = 'new' | 'acknowledged' | 'investigating' | 'resolved' | 'dismissed';
export type DeviceStatus = 'online' | 'offline' | 'warning' | 'critical';
export type LogType = 'system' | 'security' | 'network' | 'application' | 'audit';

export interface Alert {
  id: string;
  timestamp: Date;
  severity: Severity;
  attackType: AttackType;
  sourceIP: string;
  destinationIP: string;
  sourcePort: number;
  destinationPort: number;
  protocol: string;
  status: AlertStatus;
  description: string;
  ruleId: string;
  packetCount: number;
  bytesTransferred: number;
}

export interface NetworkDevice {
  id: string;
  name: string;
  type: 'server' | 'workstation' | 'router' | 'firewall' | 'switch' | 'endpoint';
  ip: string;
  mac: string;
  status: DeviceStatus;
  lastSeen: Date;
  traffic: {
    incoming: number;
    outgoing: number;
  };
  segment: string;
  alerts: number;
}

export interface LogEntry {
  id: string;
  timestamp: Date;
  type: LogType;
  severity: Severity;
  source: string;
  message: string;
  details?: string;
}

export interface DetectionRule {
  id: string;
  name: string;
  description: string;
  attackType: AttackType;
  severity: Severity;
  enabled: boolean;
  createdAt: Date;
  lastTriggered?: Date;
  triggerCount: number;
  conditions: string;
}

export interface ThreatStats {
  type: AttackType;
  count: number;
  trend: 'up' | 'down' | 'stable';
}

export interface HourlyAlertData {
  hour: string;
  alerts: number;
  critical: number;
  high: number;
  medium: number;
  low: number;
}

// Helper functions
const randomElement = <T>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];
const randomInt = (min: number, max: number): number => Math.floor(Math.random() * (max - min + 1)) + min;
const randomIP = (): string => `${randomInt(1, 255)}.${randomInt(0, 255)}.${randomInt(0, 255)}.${randomInt(1, 254)}`;
const randomMAC = (): string => Array.from({ length: 6 }, () => randomInt(0, 255).toString(16).padStart(2, '0')).join(':');

const attackTypes: AttackType[] = ['DDoS', 'Port Scan', 'SQL Injection', 'XSS', 'Brute Force', 'Malware', 'Phishing', 'DNS Tunneling', 'Data Exfiltration', 'Ransomware'];
const severities: Severity[] = ['critical', 'high', 'medium', 'low'];
const protocols = ['TCP', 'UDP', 'ICMP', 'HTTP', 'HTTPS', 'FTP', 'SSH', 'DNS', 'SMTP'];
const logTypes: LogType[] = ['system', 'security', 'network', 'application', 'audit'];
const deviceTypes: NetworkDevice['type'][] = ['server', 'workstation', 'router', 'firewall', 'switch', 'endpoint'];
const segments = ['DMZ', 'Internal', 'Guest Network', 'Production', 'Development', 'Management'];
const statuses: AlertStatus[] = ['new', 'acknowledged', 'investigating', 'resolved', 'dismissed'];
const deviceStatuses: DeviceStatus[] = ['online', 'offline', 'warning', 'critical'];

const attackDescriptions: Record<AttackType, string[]> = {
  'DDoS': [
    'Distributed denial of service attack detected from multiple sources',
    'High volume SYN flood attack in progress',
    'UDP amplification attack detected',
  ],
  'Port Scan': [
    'Sequential port scanning activity detected',
    'Stealth SYN scan from external host',
    'Comprehensive port sweep across multiple hosts',
  ],
  'SQL Injection': [
    'SQL injection attempt in login form',
    'Union-based SQL injection detected',
    'Blind SQL injection attack in progress',
  ],
  'XSS': [
    'Cross-site scripting attempt in search parameter',
    'Stored XSS payload detected',
    'DOM-based XSS vulnerability exploited',
  ],
  'Brute Force': [
    'SSH brute force attack detected',
    'Multiple failed login attempts from same source',
    'Password spraying attack in progress',
  ],
  'Malware': [
    'Trojan communication detected',
    'Malware signature matched in network traffic',
    'Command and control traffic identified',
  ],
  'Phishing': [
    'Phishing URL accessed by internal host',
    'Credential harvesting site detected',
    'Malicious email attachment downloaded',
  ],
  'DNS Tunneling': [
    'Suspicious DNS query patterns detected',
    'Data exfiltration via DNS tunneling',
    'DNS covert channel activity',
  ],
  'Data Exfiltration': [
    'Large data transfer to external IP detected',
    'Sensitive file access pattern detected',
    'Unauthorized data export attempt',
  ],
  'Ransomware': [
    'Ransomware communication signature detected',
    'File encryption activity pattern matched',
    'Ransomware payload download blocked',
  ],
};

const ruleNames: Partial<Record<AttackType, string[]>> = {
  'DDoS': ['DDoS_Volume_Check', 'SYN_Flood_Detection', 'UDP_Amplification_Rule'],
  'Port Scan': ['Port_Scan_Sequential', 'Stealth_Scan_Detection', 'Port_Sweep_Alert'],
  'SQL Injection': ['SQLi_Union_Detection', 'SQLi_Blind_Detection', 'SQLi_Login_Form'],
  'XSS': ['XSS_Reflected_Rule', 'XSS_Stored_Detection', 'XSS_DOM_Rule'],
  'Brute Force': ['SSH_Brute_Force', 'Login_Attempt_Limit', 'Password_Spray_Rule'],
  'Malware': ['C2_Traffic_Detection', 'Malware_Signature_Match', 'Trojan_Communication'],
  'Phishing': ['Phishing_URL_Block', 'Credential_Harvesting', 'Malicious_Email_Attach'],
  'DNS Tunneling': ['DNS_Tunneling_Detection', 'DNS_Data_Exfil', 'DNS_Covert_Channel'],
  'Data Exfiltration': ['Large_Transfer_Alert', 'Sensitive_Data_Access', 'Data_Export_Rule'],
  'Ransomware': ['Ransomware_C2_Rule', 'File_Encryption_Pattern', 'Ransomware_Download'],
};

// Generate single alert
export function generateAlert(id: number, recent: boolean = false): Alert {
  const attackType = randomElement(attackTypes);
  const severity = randomElement(severities);
  const status = randomElement(statuses);
  const now = new Date();
  const timestamp = recent 
    ? new Date(now.getTime() - randomInt(0, 3600000)) // Last hour
    : new Date(now.getTime() - randomInt(0, 86400000 * 7)); // Last week

  return {
    id: `ALT-${String(id).padStart(6, '0')}`,
    timestamp,
    severity,
    attackType,
    sourceIP: randomIP(),
    destinationIP: randomIP(),
    sourcePort: randomInt(1024, 65535),
    destinationPort: randomElement([22, 80, 443, 3389, 445, 21, 25, 53, 3306, 5432]),
    protocol: randomElement(protocols),
    status,
    description: randomElement(attackDescriptions[attackType]),
    ruleId: randomElement(ruleNames[attackType] || ['Generic_Rule']),
    packetCount: randomInt(100, 100000),
    bytesTransferred: randomInt(1000, 10000000),
  };
}

// Generate alerts array
export function generateAlerts(count: number = 100): Alert[] {
  return Array.from({ length: count }, (_, i) => generateAlert(i + 1, i < 20));
}

// Generate network device
export function generateDevice(id: number): NetworkDevice {
  const type = randomElement(deviceTypes);
  const namePrefixes: Record<NetworkDevice['type'], string> = {
    server: 'SRV',
    workstation: 'WS',
    router: 'RTR',
    firewall: 'FW',
    switch: 'SW',
    endpoint: 'EP',
  };
  
  const status = randomElement(deviceStatuses);
  
  return {
    id: `DEV-${String(id).padStart(4, '0')}`,
    name: `${namePrefixes[type]}-${String(id).padStart(3, '0')}`,
    type,
    ip: randomIP(),
    mac: randomMAC(),
    status,
    lastSeen: status === 'offline' 
      ? new Date(Date.now() - randomInt(3600000, 86400000))
      : new Date(),
    traffic: {
      incoming: randomInt(0, 1000000000),
      outgoing: randomInt(0, 500000000),
    },
    segment: randomElement(segments),
    alerts: status === 'critical' ? randomInt(5, 20) : status === 'warning' ? randomInt(1, 5) : 0,
  };
}

// Generate devices array
export function generateDevices(count: number = 50): NetworkDevice[] {
  return Array.from({ length: count }, (_, i) => generateDevice(i + 1));
}

// Generate log entry
export function generateLogEntry(id: number): LogEntry {
  const type = randomElement(logTypes);
  const severity = randomElement(severities);
  
  const messages: Record<LogType, string[]> = {
    system: [
      'System service started',
      'Configuration file updated',
      'Service restart initiated',
      'Memory usage threshold exceeded',
      'Disk space warning',
    ],
    security: [
      'Authentication attempt failed',
      'Permission denied for resource access',
      'Session terminated due to inactivity',
      'Certificate validation failed',
      'Encryption key rotation completed',
    ],
    network: [
      'Network interface status changed',
      'Connection timeout detected',
      'Packet loss threshold exceeded',
      'Bandwidth usage alert',
      'DNS resolution failure',
    ],
    application: [
      'Application error logged',
      'Database connection pool exhausted',
      'API rate limit reached',
      'Cache invalidation triggered',
      'Background job completed',
    ],
    audit: [
      'User login successful',
      'Configuration change audit',
      'Permission change recorded',
      'Data access logged',
      'Admin action performed',
    ],
  };
  
  return {
    id: `LOG-${String(id).padStart(8, '0')}`,
    timestamp: new Date(Date.now() - randomInt(0, 86400000)),
    type,
    severity,
    source: randomElement(['192.168.1.10', '10.0.0.5', 'server-01', 'firewall-main', 'ids-engine']),
    message: randomElement(messages[type]),
    details: `Additional context for log entry ${id}`,
  };
}

// Generate logs array
export function generateLogs(count: number = 500): LogEntry[] {
  return Array.from({ length: count }, (_, i) => generateLogEntry(i + 1));
}

// Generate detection rule
export function generateRule(id: number): DetectionRule {
  const attackType = randomElement(attackTypes);
  const severity = randomElement(severities);
  const enabled = Math.random() > 0.15; // 85% enabled
  
  return {
    id: `RULE-${String(id).padStart(4, '0')}`,
    name: randomElement(ruleNames[attackType] || [`Generic_${attackType}_Rule`]),
    description: `Detection rule for ${attackType} attacks`,
    attackType,
    severity,
    enabled,
    createdAt: new Date(Date.now() - randomInt(86400000, 86400000 * 90)),
    lastTriggered: enabled ? new Date(Date.now() - randomInt(0, 86400000 * 3)) : undefined,
    triggerCount: randomInt(0, 1000),
    conditions: `match:${attackType.toLowerCase().replace(' ', '_')};threshold:${randomInt(5, 100)};window:${randomInt(1, 60)}m`,
  };
}

// Generate rules array
export function generateRules(count: number = 30): DetectionRule[] {
  return Array.from({ length: count }, (_, i) => generateRule(i + 1));
}

// Generate hourly alert data for charts
export function generateHourlyData(): HourlyAlertData[] {
  const now = new Date();
  const data: HourlyAlertData[] = [];
  
  for (let i = 23; i >= 0; i--) {
    const hour = new Date(now.getTime() - i * 3600000);
    const totalAlerts = randomInt(10, 100);
    
    data.push({
      hour: hour.getHours().toString().padStart(2, '0') + ':00',
      alerts: totalAlerts,
      critical: randomInt(0, Math.floor(totalAlerts * 0.1)),
      high: randomInt(0, Math.floor(totalAlerts * 0.2)),
      medium: randomInt(0, Math.floor(totalAlerts * 0.4)),
      low: totalAlerts - randomInt(0, Math.floor(totalAlerts * 0.3)),
    });
  }
  
  return data;
}

// Generate threat stats for pie chart
export function generateThreatStats(): ThreatStats[] {
  return attackTypes.map(type => ({
    type,
    count: randomInt(5, 200),
    trend: randomElement(['up', 'down', 'stable']),
  }));
}

// Dashboard summary stats
export function generateDashboardStats(alerts: Alert[], devices: NetworkDevice[]) {
  const criticalAlerts = alerts.filter(a => a.severity === 'critical' && a.status === 'new').length;
  const highAlerts = alerts.filter(a => a.severity === 'high' && a.status === 'new').length;
  const mediumAlerts = alerts.filter(a => a.severity === 'medium' && a.status === 'new').length;
  const lowAlerts = alerts.filter(a => a.severity === 'low' && a.status === 'new').length;
  
  const onlineDevices = devices.filter(d => d.status === 'online').length;
  const offlineDevices = devices.filter(d => d.status === 'offline').length;
  const warningDevices = devices.filter(d => d.status === 'warning').length;
  const criticalDevices = devices.filter(d => d.status === 'critical').length;
  
  return {
    totalAlerts: alerts.length,
    newAlerts: alerts.filter(a => a.status === 'new').length,
    criticalAlerts,
    highAlerts,
    mediumAlerts,
    lowAlerts,
    threatsBlocked: randomInt(50, 500),
    onlineDevices,
    offlineDevices,
    warningDevices,
    criticalDevices,
    systemHealth: Math.round((onlineDevices / devices.length) * 100),
  };
}
