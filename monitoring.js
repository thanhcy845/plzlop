// Production Monitoring System
// Track performance, errors, và detection patterns

class ProductionMonitor {
    constructor() {
        this.metrics = {
            requests: {
                total: 0,
                success: 0,
                errors: 0,
                avgResponseTime: 0
            },
            processors: {
                'A': { used: 0, errors: 0 },
                'B': { used: 0, errors: 0 },
                'C': { used: 0, errors: 0 },
                'Fallback': { used: 0, errors: 0 }
            },
            riskLevels: {
                'low': 0,
                'medium': 0,
                'high': 0
            },
            errors: [],
            performance: []
        };
        
        this.alerts = {
            highErrorRate: 0.1, // 10% error rate triggers alert
            slowResponse: 5000,  // 5 seconds response time alert
            highRiskRatio: 0.3   // 30% high risk requests alert
        };
    }

    // Track request metrics
    trackRequest(startTime, endTime, success, processorType, riskLevel, error = null) {
        const responseTime = endTime - startTime;
        
        // Update totals
        this.metrics.requests.total++;
        if (success) {
            this.metrics.requests.success++;
        } else {
            this.metrics.requests.errors++;
        }
        
        // Update average response time
        this.metrics.requests.avgResponseTime = 
            (this.metrics.requests.avgResponseTime * (this.metrics.requests.total - 1) + responseTime) / 
            this.metrics.requests.total;
        
        // Track processor usage
        if (this.metrics.processors[processorType]) {
            this.metrics.processors[processorType].used++;
            if (!success) {
                this.metrics.processors[processorType].errors++;
            }
        }
        
        // Track risk levels
        if (this.metrics.riskLevels[riskLevel]) {
            this.metrics.riskLevels[riskLevel]++;
        }
        
        // Store error details
        if (error) {
            this.metrics.errors.push({
                timestamp: endTime,
                error: error.message,
                processorType,
                riskLevel,
                responseTime
            });
            
            // Keep only recent errors (last 100)
            if (this.metrics.errors.length > 100) {
                this.metrics.errors = this.metrics.errors.slice(-100);
            }
        }
        
        // Store performance data
        this.metrics.performance.push({
            timestamp: endTime,
            responseTime,
            processorType,
            riskLevel,
            success
        });
        
        // Keep only recent performance data (last 1000)
        if (this.metrics.performance.length > 1000) {
            this.metrics.performance = this.metrics.performance.slice(-1000);
        }
        
        // Check alerts
        this.checkAlerts();
    }

    // Check for alert conditions
    checkAlerts() {
        const total = this.metrics.requests.total;
        if (total < 10) return; // Need minimum data points
        
        const errorRate = this.metrics.requests.errors / total;
        const highRiskRate = this.metrics.riskLevels.high / total;
        const avgResponseTime = this.metrics.requests.avgResponseTime;
        
        // High error rate alert
        if (errorRate > this.alerts.highErrorRate) {
            this.sendAlert('HIGH_ERROR_RATE', `Error rate: ${(errorRate * 100).toFixed(1)}%`);
        }
        
        // Slow response alert  
        if (avgResponseTime > this.alerts.slowResponse) {
            this.sendAlert('SLOW_RESPONSE', `Avg response time: ${avgResponseTime.toFixed(0)}ms`);
        }
        
        // High risk ratio alert
        if (highRiskRate > this.alerts.highRiskRatio) {
            this.sendAlert('HIGH_RISK_RATIO', `High risk requests: ${(highRiskRate * 100).toFixed(1)}%`);
        }
    }

    // Send alert (in production, this would integrate with notification systems)
    sendAlert(type, message) {
        const alert = {
            type,
            message,
            timestamp: Date.now(),
            metrics: this.getHealthSummary()
        };
        
        // In production: send to Slack/Discord/Email
        console.warn(`🚨 ALERT [${type}]: ${message}`, alert);
    }

    // Get current health summary
    getHealthSummary() {
        const total = this.metrics.requests.total;
        if (total === 0) {
            return {
                status: 'INITIALIZING',
                requests: 0,
                successRate: 0,
                avgResponseTime: 0
            };
        }
        
        const successRate = this.metrics.requests.success / total;
        const errorRate = this.metrics.requests.errors / total;
        
        let status = 'HEALTHY';
        if (errorRate > 0.2) {
            status = 'CRITICAL';
        } else if (errorRate > 0.1 || this.metrics.requests.avgResponseTime > 3000) {
            status = 'WARNING';
        }
        
        return {
            status,
            requests: total,
            successRate: (successRate * 100).toFixed(1) + '%',
            errorRate: (errorRate * 100).toFixed(1) + '%',
            avgResponseTime: Math.round(this.metrics.requests.avgResponseTime) + 'ms',
            processors: this.getProcessorStats(),
            riskDistribution: this.getRiskDistribution()
        };
    }

    // Get processor performance stats
    getProcessorStats() {
        const stats = {};
        for (const [type, data] of Object.entries(this.metrics.processors)) {
            const total = data.used;
            const errorRate = total > 0 ? (data.errors / total) : 0;
            
            stats[type] = {
                usage: total,
                errorRate: (errorRate * 100).toFixed(1) + '%',
                status: errorRate > 0.15 ? 'WARNING' : 'OK'
            };
        }
        return stats;
    }

    // Get risk level distribution
    getRiskDistribution() {
        const total = Object.values(this.metrics.riskLevels).reduce((a, b) => a + b, 0);
        if (total === 0) return {};
        
        const distribution = {};
        for (const [level, count] of Object.entries(this.metrics.riskLevels)) {
            distribution[level] = ((count / total) * 100).toFixed(1) + '%';
        }
        return distribution;
    }

    // Get recent performance trends
    getPerformanceTrends() {
        const recent = this.metrics.performance.slice(-50); // Last 50 requests
        if (recent.length === 0) return null;
        
        const avgResponseTime = recent.reduce((sum, item) => sum + item.responseTime, 0) / recent.length;
        const successRate = recent.filter(item => item.success).length / recent.length;
        
        return {
            recentRequests: recent.length,
            avgResponseTime: Math.round(avgResponseTime) + 'ms',
            successRate: (successRate * 100).toFixed(1) + '%',
            trend: this.calculateTrend(recent)
        };
    }

    // Calculate performance trend
    calculateTrend(data) {
        if (data.length < 10) return 'INSUFFICIENT_DATA';
        
        const firstHalf = data.slice(0, Math.floor(data.length / 2));
        const secondHalf = data.slice(Math.floor(data.length / 2));
        
        const firstAvg = firstHalf.reduce((sum, item) => sum + item.responseTime, 0) / firstHalf.length;
        const secondAvg = secondHalf.reduce((sum, item) => sum + item.responseTime, 0) / secondHalf.length;
        
        const change = ((secondAvg - firstAvg) / firstAvg) * 100;
        
        if (Math.abs(change) < 5) return 'STABLE';
        return change > 0 ? 'DEGRADING' : 'IMPROVING';
    }

    // Export metrics for analysis
    exportMetrics() {
        return {
            ...this.metrics,
            healthSummary: this.getHealthSummary(),
            performanceTrends: this.getPerformanceTrends(),
            timestamp: Date.now()
        };
    }

    // Reset metrics (useful for testing)
    reset() {
        this.metrics = {
            requests: { total: 0, success: 0, errors: 0, avgResponseTime: 0 },
            processors: {
                'A': { used: 0, errors: 0 },
                'B': { used: 0, errors: 0 },
                'C': { used: 0, errors: 0 },
                'Fallback': { used: 0, errors: 0 }
            },
            riskLevels: { 'low': 0, 'medium': 0, 'high': 0 },
            errors: [],
            performance: []
        };
    }
}

// Global monitor instance
const monitor = new ProductionMonitor();

module.exports = { ProductionMonitor, monitor };