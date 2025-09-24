// UID Bypass Forwarder - Vercel Implementation  
// Port từ UIDBypass C# OnResponse method
// Xử lý response packets từ MajorLogin endpoint

module.exports = async function handler(req, res) {
    // Set CORS headers
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    res.setHeader('Cache-Control', 'no-cache');
    
    // Handle preflight OPTIONS request
    if (req.method === 'OPTIONS') {
        return res.status(200).end();
    }
    
    if (req.method !== 'POST') {
        return res.status(405).json({ 
            success: false, 
            error: 'Method not allowed' 
        });
    }
    
    try {
        const { cipherHex } = req.body;
        
        if (!cipherHex) {
            return res.status(400).json({
                success: false,
                error: 'Missing cipherHex parameter'
            });
        }
        
        // Process immediately for minimal latency
        
        // Convert hex to buffer
        const responseData = Buffer.from(cipherHex, 'hex');
        
        // UIDBypass response processing logic
        // Port từ C# OnResponse method  
        const processedData = await processLoginResponse(responseData);
        const processedHex = processedData.toString('hex').toLowerCase();
        
        return res.status(200).json({
            success: true,
            cipherHex: processedHex,
            message: 'Response processed successfully'
        });
        
    } catch (error) {
        console.error('Forwarding error:', error);
        
        return res.status(500).json({
            success: false,
            error: 'Internal forwarding error',
            message: error.message
        });
    }
}

// UIDBypass response processing - Port từ C# source
async function processLoginResponse(responseData) {
    // TODO: Implement actual decrypt/modify/encrypt logic
    // Hiện tại dùng placeholder để test connectivity
    
    const processed = Buffer.from(responseData);
    
    // Placeholder response modification logic
    // Thực tế cần:
    // 1. Decrypt server response  
    // 2. Parse response protobuf
    // 3. Modify UID validation results
    // 4. Re-encrypt for client
    
    return processed;
}
