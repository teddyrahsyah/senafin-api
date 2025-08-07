import fs from 'fs';
import path from 'path';

export class LogViewer {
  private logDir = path.join(process.cwd(), 'logs');

  /**
   * Get recent logs from combined log file
   */
  getRecentLogs(lines: number = 50): string[] {
    const logFile = path.join(this.logDir, 'combined.log');
    
    if (!fs.existsSync(logFile)) {
      return ['No log file found'];
    }

    const content = fs.readFileSync(logFile, 'utf-8');
    const logLines = content.split('\n').filter(line => line.trim());
    
    return logLines.slice(-lines);
  }

  /**
   * Get error logs
   */
  getErrorLogs(lines: number = 50): string[] {
    const logFile = path.join(this.logDir, 'error.log');
    
    if (!fs.existsSync(logFile)) {
      return ['No error log file found'];
    }

    const content = fs.readFileSync(logFile, 'utf-8');
    const logLines = content.split('\n').filter(line => line.trim());
    
    return logLines.slice(-lines);
  }

  /**
   * Clear all log files
   */
  clearLogs(): void {
    const files = ['combined.log', 'error.log'];
    
    files.forEach(file => {
      const filePath = path.join(this.logDir, file);
      if (fs.existsSync(filePath)) {
        fs.writeFileSync(filePath, '');
      }
    });
  }

  /**
   * Get log file sizes
   */
  getLogFileSizes(): Record<string, number> {
    const files = ['combined.log', 'error.log'];
    const sizes: Record<string, number> = {};
    
    files.forEach(file => {
      const filePath = path.join(this.logDir, file);
      if (fs.existsSync(filePath)) {
        const stats = fs.statSync(filePath);
        sizes[file] = stats.size;
      } else {
        sizes[file] = 0;
      }
    });
    
    return sizes;
  }
} 