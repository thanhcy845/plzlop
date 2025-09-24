// Traffic Distribution System - Anti-Detection
// Phân phối traffic qua multiple endpoints để tránh pattern detection

class TrafficDistributor {
    constructor() {
        this.endpointPool = [
            { url: 'primary', weight: 0.4, status: 'active' },
            { url: 'secondary', weight: 0.3, status: 'active' },  
            { url: 'tertiary', weight: 0.2, status: 'active' },
            { url: 'fallback', weight: 0.1, status: 'active' }
        ];
        
        this.requestHistory = new Map();
        this.healthCheck = new Map();
        this.loadBalancer = new WeightedRoundRobin();
    }

    // Select optimal endpoint based on current conditions
    selectEndpoint(clientId, requestType) {
        // 1. Check client history to avoid pattern
        const clientHistory = this.getClientHistory(clientId);
        
        // 2. Apply anti-pattern logic
        const availableEndpoints = this.filterEndpoints(clientHistory, requestType);
        
        // 3. Select based on weighted distribution
        const selected = this.loadBalancer.select(availableEndpoints);
        
        // 4. Update history
        this.updateHistory(clientId, selected);
        
        return selected;
    }

    getClientHistory(clientId) {
        if (!this.requestHistory.has(clientId)) {
            this.requestHistory.set(clientId, {
                endpoints: [],
                lastRequest: 0,
                pattern: []
            });
        }
        return this.requestHistory.get(clientId);
    }

    filterEndpoints(history, requestType) {
        const available = this.endpointPool.filter(ep => ep.status === 'active');
        
        // Avoid using same endpoint repeatedly
        if (history.endpoints.length > 0) {
            const lastUsed = history.endpoints.slice(-2);
            return available.filter(ep => !lastUsed.includes(ep.url));
        }
        
        return available;
    }

    updateHistory(clientId, endpoint) {
        const history = this.requestHistory.get(clientId);
        history.endpoints.push(endpoint.url);
        history.lastRequest = Date.now();
        
        // Keep only recent history
        if (history.endpoints.length > 10) {
            history.endpoints = history.endpoints.slice(-5);
        }
    }

    // Health monitoring
    reportEndpointHealth(url, status, responseTime) {
        this.healthCheck.set(url, {
            status: status,
            responseTime: responseTime,
            lastCheck: Date.now()
        });
        
        // Update endpoint status
        const endpoint = this.endpointPool.find(ep => ep.url === url);
        if (endpoint) {
            endpoint.status = status === 200 ? 'active' : 'degraded';
        }
    }

    // Adaptive weight adjustment
    adjustWeights() {
        const now = Date.now();
        
        this.endpointPool.forEach(endpoint => {
            const health = this.healthCheck.get(endpoint.url);
            
            if (health && now - health.lastCheck < 60000) {
                // Adjust weight based on performance
                if (health.responseTime < 100) {
                    endpoint.weight = Math.min(endpoint.weight * 1.1, 0.6);
                } else if (health.responseTime > 500) {
                    endpoint.weight = Math.max(endpoint.weight * 0.9, 0.05);
                }
            }
        });
        
        // Normalize weights
        const totalWeight = this.endpointPool.reduce((sum, ep) => sum + ep.weight, 0);
        this.endpointPool.forEach(ep => {
            ep.weight = ep.weight / totalWeight;
        });
    }
}

class WeightedRoundRobin {
    constructor() {
        this.currentWeights = new Map();
    }

    select(endpoints) {
        if (endpoints.length === 0) return null;
        if (endpoints.length === 1) return endpoints[0];

        let selected = null;
        let totalWeight = 0;

        endpoints.forEach(endpoint => {
            const currentWeight = this.currentWeights.get(endpoint.url) || 0;
            const newWeight = currentWeight + endpoint.weight;
            this.currentWeights.set(endpoint.url, newWeight);
            totalWeight += endpoint.weight;

            if (!selected || newWeight > this.currentWeights.get(selected.url)) {
                selected = endpoint;
            }
        });

        // Reduce selected endpoint's current weight
        if (selected) {
            const currentWeight = this.currentWeights.get(selected.url);
            this.currentWeights.set(selected.url, currentWeight - totalWeight);
        }

        return selected;
    }
}

// Request pattern analyzer
class PatternAnalyzer {
    constructor() {
        this.patterns = new Map();
        this.suspiciousPatterns = [
            'rapid_succession',
            'fixed_interval', 
            'burst_pattern',
            'identical_requests'
        ];
    }

    analyzeRequest(clientId, timestamp, fingerprint) {
        const clientPatterns = this.getClientPatterns(clientId);
        
        // Add current request
        clientPatterns.requests.push({
            timestamp: timestamp,
            fingerprint: fingerprint
        });

        // Keep only recent requests
        const cutoff = timestamp - 300000; // 5 minutes
        clientPatterns.requests = clientPatterns.requests.filter(
            req => req.timestamp > cutoff
        );

        // Analyze patterns
        const analysis = this.detectPatterns(clientPatterns.requests);
        clientPatterns.analysis = analysis;

        return analysis;
    }

    getClientPatterns(clientId) {
        if (!this.patterns.has(clientId)) {
            this.patterns.set(clientId, {
                requests: [],
                analysis: { risk: 'low', patterns: [] }
            });
        }
        return this.patterns.get(clientId);
    }

    detectPatterns(requests) {
        const analysis = { risk: 'low', patterns: [] };
        
        if (requests.length < 3) return analysis;

        // Check for rapid succession
        if (this.detectRapidSuccession(requests)) {
            analysis.patterns.push('rapid_succession');
            analysis.risk = 'medium';
        }

        // Check for fixed intervals
        if (this.detectFixedInterval(requests)) {
            analysis.patterns.push('fixed_interval');
            analysis.risk = 'high';
        }

        // Check for identical requests
        if (this.detectIdenticalRequests(requests)) {
            analysis.patterns.push('identical_requests');
            analysis.risk = 'high';
        }

        return analysis;
    }

    detectRapidSuccession(requests) {
        // More than 5 requests in 10 seconds
        const recent = requests.filter(req => 
            Date.now() - req.timestamp < 10000
        );
        return recent.length > 5;
    }

    detectFixedInterval(requests) {
        if (requests.length < 4) return false;

        const intervals = [];
        for (let i = 1; i < requests.length; i++) {
            intervals.push(requests[i].timestamp - requests[i-1].timestamp);
        }

        // Check if intervals are too similar
        const avgInterval = intervals.reduce((a, b) => a + b) / intervals.length;
        const variance = intervals.reduce((sum, interval) => {
            return sum + Math.pow(interval - avgInterval, 2);
        }, 0) / intervals.length;

        return Math.sqrt(variance) < avgInterval * 0.1; // Low variance = fixed pattern
    }

    detectIdenticalRequests(requests) {
        const fingerprints = requests.map(req => req.fingerprint);
        const unique = new Set(fingerprints);
        
        // More than 70% identical fingerprints
        return unique.size / fingerprints.length < 0.3;
    }
}

module.exports = { 
    TrafficDistributor, 
    WeightedRoundRobin, 
    PatternAnalyzer 
};