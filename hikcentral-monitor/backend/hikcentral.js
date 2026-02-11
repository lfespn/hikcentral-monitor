const crypto = require('crypto');
const uuid = require('uuid');

class HikCentralClient {
    constructor(config) {
        this.appKey = config.appKey;
        this.appSecret = config.appSecret;
        this.baseUrl = config.baseUrl; // e.g., https://192.168.1.8:443
        this.timeout = config.timeout || 15000;
    }

    /**
     * Calculate HMAC-SHA256 Signature
     */
    calculateSignature(method, path, headers) {
        // 1. Build the string to sign
        // HTTPMethod + "\n" + Accept + "\n" + Content-MD5 + "\n" + Content-Type + "\n" + Date + "\n" + CanonicalizedHeaders + CanonicalizedResource
        
        const accept = headers['Accept'] || '*/*'; 
        const contentMd5 = headers['Content-MD5'] || '';
        const contentType = headers['Content-Type'] || ''; 
        const date = headers['Date'] || '';
        
        // Filter headers starting with x-ca-
        const xCaHeaders = Object.keys(headers)
            .filter(key => key.toLowerCase().startsWith('x-ca-'))
            .sort()
            .map(key => `${key.toLowerCase()}:${headers[key]}`)
            .join('\n');

        const stringToSign = `${method.toUpperCase()}\n${accept}\n${contentMd5}\n${contentType}\n${date}\n${xCaHeaders}\n${path}`;

        // 2. Sign with HMAC-SHA256
        const hmac = crypto.createHmac('sha256', this.appSecret);
        hmac.update(stringToSign);
        return hmac.digest('base64');
    }

    async request(method, path, body = null, query = {}) {
        const url = `${this.baseUrl}${path}`;
        
        // Prepare Headers
        const headers = {
            'Accept': '*/*',
            'Content-Type': 'application/json',
            'Date': new Date().toUTCString(),
            'X-Ca-Key': this.appKey,
            'X-Ca-Timestamp': Date.now().toString(),
            'X-Ca-Nonce': uuid.v4(),
        };

        // Construct Path with Query for Signature if needed (HikCentral usually signs the path excluding query, but checks vary)
        // Standard Artemis/OpenAPI usually signs just the path.
        
        const signature = this.calculateSignature(method, path, headers);
        headers['X-Ca-Signature'] = signature;
        headers['X-Ca-Signature-Headers'] = 'x-ca-key,x-ca-timestamp,x-ca-nonce';

        // Add 'x-ca-signature-headers' to the signature calculation if mandated by strict mode, 
        // but usually for Artemis it's implicit or correctly handled by the order.
        // Let's re-calculate to be safe if we want to include that header in the signed string.
        // Actually, HikCentral documentation usually implies signing only the headers that exist *before* signature generation.
        
        try {
            const config = {
                method,
                url,
                headers,
                data: body,
                params: query,
                timeout: this.timeout,
                // SELF SIGNED CERT SUPPORT
                httpsAgent: new (require('https').Agent)({ rejectUnauthorized: false }) 
            };
            
            // console.log('Requesting:', config); // Debug
            
            const response = await require('axios')(config);
            return response.data;
        } catch (error) {
            console.error('HikCentral API Error:', error.response ? error.response.data : error.message);
            throw error;
        }
    }
    
    // Specific API Methods
    async getEvents(pageNo = 1, pageSize = 20) {
        // Endpoint for events: /artemis/api/acs/v1/door/events
        // Note: verify the exact endpoint in your HikCentral OpenAPI documentation
        return this.request('POST', '/artemis/api/acs/v1/door/events', {
            pageNo,
            pageSize,
            startTime: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(), // Last 24 hours
            endTime: new Date().toISOString()
        });
    }

    async getPersonPhoto(personId) {
       // Endpoint might vary, e.g., /artemis/api/resource/v1/person/picture
       return this.request('POST', '/artemis/api/resource/v1/person/picture', {
           personId
       });
    }
}

module.exports = HikCentralClient;
