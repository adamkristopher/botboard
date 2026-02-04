/**
 * BotBoard Configuration
 * Paths to OpenClaw log files
 */

import { homedir } from 'os';
import path from 'path';

export const config = {
  // Gateway logs: /tmp/openclaw/openclaw-YYYY-MM-DD.log
  gatewayLogsDir: '/tmp/openclaw',
  gatewayLogPattern: 'openclaw-*.log',

  // Session transcripts: ~/.openclaw/agents/<agentId>/sessions/*.jsonl
  openclawDir: path.join(homedir(), '.openclaw'),
  agentsDir: path.join(homedir(), '.openclaw', 'agents'),

  // Date format for log files
  dateFormat: 'YYYY-MM-DD',
};

/**
 * Get the path to a gateway log file for a specific date
 */
export function getGatewayLogPath(date: string): string {
  return path.join(config.gatewayLogsDir, `openclaw-${date}.log`);
}

/**
 * Get the path to session files for an agent
 */
export function getSessionsPath(agentId: string): string {
  return path.join(config.agentsDir, agentId, 'sessions');
}
