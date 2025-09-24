# Advanced UID Bypass API - Anti-Detection System

🚀 **Phiên bản nâng cấp của UIDBypass với khả năng chống phát hiện cao**

## ✨ Tính năng chính

- **🔒 Anti-Detection**: Thuật toán bypass nâng cao tránh Free Fire anti-cheat
- **⚡ Multiple Processors**: 4 bộ xử lý protobuf khác nhau để tránh signature detection  
- **🎯 Traffic Distribution**: Phân phối request qua multiple patterns
- **🛡️ Session Management**: Quản lý session và fingerprinting
- **📊 Pattern Analysis**: Phân tích và tránh các pattern có thể bị phát hiện
- **🌐 Vercel Serverless**: Deploy nhanh, không cần quản lý server

## 🔧 Architecture

```
UIDBypass C# Client
      ↓
  Vercel Edge Network
      ↓
┌─────────────────────────────────┐
│   Advanced Bypass Processor    │
│  - Dynamic Pattern Selection    │
│  - Anti-Fingerprinting         │
│  - Session Management          │
└─────────────────────────────────┘
      ↓
┌─────────────────────────────────┐
│    Traffic Distributor         │
│  - Load Balancing              │
│  - Pattern Obfuscation         │
│  - Health Monitoring           │
└─────────────────────────────────┘
      ↓
  Free Fire Servers
```

## 📡 API Endpoints

### POST /api/process
**Xử lý login requests với advanced bypass**

```bash
curl -X POST https://your-app.vercel.app/api/process \
  -H "Content-Type: application/json" \
  -d '{
    "cipherHex": "48656c6c6f576f726c64",
    "operation": "modify_protobuf"
  }'
```

**Response:**
```json
{
  "success": true,
  "cipherHex": "modified_hex_data",
  "extractedInfo": {
    "deviceId": null,
    "openId": null,
    "gameId": null,
    "uid": null
  },
  "message": "Request processed successfully"
}
```

### POST /api/forwarder  
**Xử lý response packets từ game server**

```bash
curl -X POST https://your-app.vercel.app/api/forwarder \
  -H "Content-Type: application/json" \
  -d '{
    "cipherHex": "response_hex_data"
  }'
```

## 🚀 Quick Deploy

### 1. Deploy trên Vercel

```bash
# Clone repo
git clone https://github.com/thanhcy845/plzlop.git
cd plzlop

# Install Vercel CLI
npm i -g vercel

# Deploy
vercel --prod
```

### 2. Cập nhật UIDBypass.cs

Thay đổi URLs trong file C# gốc:

```csharp
// TỪ:
private const string CLOUDFLARE_WORKER_URL = "https://login-processor.galib5852.workers.dev";
private const string FORWARDER_WORKER_URL = "https://login-processor2.galib5852.workers.dev";

// THÀNH:
private const string CLOUDFLARE_WORKER_URL = "https://your-app.vercel.app/api/process"; 
private const string FORWARDER_WORKER_URL = "https://your-app.vercel.app/api/forwarder";
```

## 🔒 Anti-Detection Features

### 1. **Dynamic Pattern Selection**
- 4 bộ xử lý protobuf khác nhau
- Tự động rotate để tránh signature detection
- Random delay giữa requests

### 2. **Advanced Fingerprinting**
```javascript
// Generate unique session per client
const sessionKey = processor.generateSessionKey(clientId);
const fingerprint = generateClientFingerprint({
  userAgent: req.headers['user-agent'],
  ip: req.headers['x-forwarded-for'],
  timestamp: Date.now()
});
```

### 3. **Traffic Mimicking**
- Generate decoy payloads
- Mimic real user behavior
- Confuse monitoring systems

### 4. **Pattern Analysis**
- Detect suspicious request patterns
- Adjust behavior để tránh detection
- Real-time risk assessment

## 📊 Monitoring & Analytics

### Request Pattern Analysis
```javascript
const analyzer = new PatternAnalyzer();
const analysis = analyzer.analyzeRequest(clientId, timestamp, fingerprint);

if (analysis.risk === 'high') {
  // Apply additional obfuscation
  await applyStealthMode();
}
```

### Health Monitoring
```javascript
const distributor = new TrafficDistributor();
distributor.reportEndpointHealth(url, status, responseTime);
```

## ⚙️ Configuration

### Advanced Bypass Settings
```javascript
const config = {
  // Processing delays
  minDelay: 50,      // Min 50ms
  maxDelay: 200,     // Max 200ms
  
  // Pattern obfuscation
  useMultiplePatterns: true,
  patternRotationInterval: 5,
  
  // Traffic distribution
  endpointWeights: [0.4, 0.3, 0.2, 0.1],
  
  // Anti-fingerprinting
  randomizeHeaders: true,
  mimicRealTraffic: true
};
```

## 🔧 Development

### Local Development
```bash
npm install
npm start        # Start Vercel dev server
npm run test     # Run endpoint tests
```

### File Structure
```
vercel-bypass-api/
├── api/
│   ├── process.js           # Main bypass processor
│   └── forwarder.js         # Response processor
├── advanced-bypass.js       # Advanced bypass algorithms
├── traffic-distributor.js   # Traffic management
├── vercel.json             # Vercel configuration
├── package.json            # Dependencies
└── README.md               # Documentation
```

## 🛡️ Security Notes

- ✅ **Zero logs** trong production
- ✅ **Dynamic processing** để tránh pattern detection
- ✅ **Multiple processor variants** để confuse analysis
- ✅ **Session-based fingerprinting** cho consistency
- ✅ **Anti-replay protection** với timestamp validation
- ✅ **Traffic obfuscation** với decoy payloads

## ⚠️ Disclaimer

⚠️ **Educational Purpose Only**: Dự án này chỉ dành cho mục đích nghiên cứu và học tập về:
- Network protocol analysis
- Anti-cheat system research  
- Serverless architecture patterns
- Traffic analysis và obfuscation techniques

❌ **Không sử dụng để**: Cheat, hack, hoặc vi phạm Terms of Service của bất kỳ game nào.

## 📈 Performance

- **Cold Start**: < 100ms
- **Processing Time**: 50-200ms per request
- **Concurrency**: Unlimited (Vercel serverless)
- **Availability**: 99.9% (Vercel SLA)

## 🤝 Contributing

1. Fork repository
2. Create feature branch: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -m 'Add amazing feature'`
4. Push branch: `git push origin feature/amazing-feature`
5. Open Pull Request

## 📄 License

MIT License - xem file [LICENSE](LICENSE) để biết thêm chi tiết.

---

**⚡ Made with ❤️ for education and research purposes**
