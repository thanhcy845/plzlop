// Health Check & Monitoring Endpoint
// Provides system status và performance metrics

const { monitor } = require('../monitoring.js');

module.exports = async function handler(req, res) {
    // Set CORS headers
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    res.setHeader('Cache-Control', 'no-cache');
    
    // Handle preflight OPTIONS request
    if (req.method === 'OPTIONS') {
        return res.status(200).end();
    }
    
    if (req.method !== 'GET') {
        return res.status(405).json({ 
            success: false, 
            error: 'Method not allowed' 
        });
    }
    
    try {
        const healthSummary = monitor.getHealthSummary();
        const performanceTrends = monitor.getPerformanceTrends();
        const processorStats = monitor.getProcessorStats();
        
        // Basic system info
        const systemInfo = {
            timestamp: Date.now(),
            uptime: process.uptime(),
            memory: {
                used: Math.round(process.memoryUsage().heapUsed / 1024 / 1024) + ' MB',
                total: Math.round(process.memoryUsage().heapTotal / 1024 / 1024) + ' MB'
            },
            version: '2.0.0'
        };
        
        // Determine overall health status
        let overallStatus = 'HEALTHY';
        if (healthSummary.status === 'CRITICAL') {
            overallStatus = 'CRITICAL';
        } else if (healthSummary.status === 'WARNING') {
            overallStatus = 'WARNING';
        }
        
        const healthCheck = {
            success: true,
            status: overallStatus,
            system: systemInfo,
            metrics: {
                requests: {
                    total: healthSummary.requests,
                    successRate: healthSummary.successRate,
                    errorRate: healthSummary.errorRate,
                    avgResponseTime: healthSummary.avgResponseTime
                },
                processors: processorStats,
                riskDistribution: healthSummary.riskDistribution,
                performance: performanceTrends
            },
            endpoints: {
                '/api/process': checkEndpointHealth('process'),
                '/api/forwarder': checkEndpointHealth('forwarder')
            }
        };
        
        // Different response codes based on health
        let statusCode = 200;
        if (overallStatus === 'WARNING') statusCode = 200; // Still OK
        if (overallStatus === 'CRITICAL') statusCode = 503; // Service Unavailable
        
        return res.status(statusCode).json(healthCheck);
        
    } catch (error) {
        return res.status(500).json({
            success: false,
            status: 'ERROR',
            error: 'Health check failed',
            message: error.message,
            timestamp: Date.now()
        });
    }
};

// Check individual endpoint health
function checkEndpointHealth(endpointName) {
    const processorMap = {
        'process': ['A', 'B', 'C', 'Fallback'],
        'forwarder': ['Fallback']
    };
    
    const relevantProcessors = processorMap[endpointName] || [];
    const stats = monitor.getProcessorStats();
    
    let status = 'HEALTHY';
    let totalUsage = 0;
    let avgErrorRate = 0;
    
    relevantProcessors.forEach(processor => {
        if (stats[processor]) {
            totalUsage += stats[processor].usage;
            const errorRate = parseFloat(stats[processor].errorRate.replace('%', ''));
            avgErrorRate += errorRate;
            
            if (stats[processor].status === 'WARNING') {
                status = 'WARNING';
            }
        }
    });
    
    avgErrorRate = relevantProcessors.length > 0 ? avgErrorRate / relevantProcessors.length : 0;
    
    return {
        status: status,
        usage: totalUsage,
        errorRate: avgErrorRate.toFixed(1) + '%',
        lastCheck: Date.now()
    };
}