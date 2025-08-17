class ArtificialHorizonWebSocket {
    constructor(horizonInstance, wsUrl, options = {}) {
        this.horizon = horizonInstance;
        this.wsUrl = wsUrl;
        this.ws = null;
        this.reconnectAttempts = 0;
        this.maxReconnectAttempts = options.maxReconnectAttempts || 5;
        this.reconnectInterval = options.reconnectInterval || 3000;
        this.onConnectionChange = options.onConnectionChange || null;
        this.onDataReceived = options.onDataReceived || null;
        this.onError = options.onError || null;
        
        // Auto-connect on instantiation
        this.connect();
    }
    
    connect() {
        try {
            this.ws = new WebSocket(this.wsUrl);
            
            this.ws.onopen = (event) => {
                console.log('WebSocket connected to:', this.wsUrl);
                this.reconnectAttempts = 0;
                if (this.onConnectionChange) {
                    this.onConnectionChange('connected', event);
                }
            };
            
            this.ws.onmessage = (event) => {
                try {
                    const data = JSON.parse(event.data);
                    this.handleAttitudeData(data);
                    
                    if (this.onDataReceived) {
                        this.onDataReceived(data);
                    }
                } catch (error) {
                    console.error('Error parsing WebSocket message:', error, event.data);
                    if (this.onError) {
                        this.onError('parse_error', error);
                    }
                }
            };
            
            this.ws.onclose = (event) => {
                console.log('WebSocket connection closed:', event.code, event.reason);
                if (this.onConnectionChange) {
                    this.onConnectionChange('disconnected', event);
                }
                
                // Attempt reconnection if not a clean close
                if (event.code !== 1000 && this.reconnectAttempts < this.maxReconnectAttempts) {
                    setTimeout(() => {
                        this.reconnectAttempts++;
                        console.log(`Reconnection attempt ${this.reconnectAttempts}/${this.maxReconnectAttempts}`);
                        this.connect();
                    }, this.reconnectInterval);
                }
            };
            
            this.ws.onerror = (error) => {
                console.error('WebSocket error:', error);
                if (this.onError) {
                    this.onError('connection_error', error);
                }
            };
            
        } catch (error) {
            console.error('Failed to create WebSocket connection:', error);
            if (this.onError) {
                this.onError('creation_error', error);
            }
        }
    }
    
    handleAttitudeData(data) {
        // Support multiple data formats
        let pitch = 0;
        let roll = 0;
        
        // Format 1: {pitch: value, roll: value}
        if (data.hasOwnProperty('pitch') && data.hasOwnProperty('roll')) {
            pitch = parseFloat(data.pitch);
            roll = parseFloat(data.roll);
        }
        // Format 2: {attitude: {pitch: value, roll: value}}
        else if (data.attitude && data.attitude.pitch !== undefined && data.attitude.roll !== undefined) {
            pitch = parseFloat(data.attitude.pitch);
            roll = parseFloat(data.attitude.roll);
        }
        // Format 3: Array [pitch, roll]
        else if (Array.isArray(data) && data.length >= 2) {
            pitch = parseFloat(data[0]);
            roll = parseFloat(data[1]);
        }
        // Format 4: Named array {data: [pitch, roll]}
        else if (data.data && Array.isArray(data.data) && data.data.length >= 2) {
            pitch = parseFloat(data.data[0]);
            roll = parseFloat(data.data[1]);
        }
        else {
            console.warn('Unknown data format received:', data);
            return;
        }
        
        // Validate ranges
        if (isNaN(pitch) || isNaN(roll)) {
            console.warn('Invalid attitude data received - pitch or roll is NaN:', {pitch, roll});
            return;
        }
        
        // Update the horizon
        this.horizon.updateAttitude(pitch, roll);
    }
    
    disconnect() {
        if (this.ws) {
            this.ws.close(1000, 'Manual disconnect');
            this.ws = null;
        }
    }
    
    reconnect() {
        this.disconnect();
        this.reconnectAttempts = 0;
        this.connect();
    }
    
    send(data) {
        if (this.ws && this.ws.readyState === WebSocket.OPEN) {
            this.ws.send(JSON.stringify(data));
        } else {
            console.warn('WebSocket is not connected. Cannot send data:', data);
        }
    }
    
    getConnectionState() {
        if (!this.ws) return 'disconnected';
        
        switch (this.ws.readyState) {
            case WebSocket.CONNECTING:
                return 'connecting';
            case WebSocket.OPEN:
                return 'connected';
            case WebSocket.CLOSING:
                return 'closing';
            case WebSocket.CLOSED:
                return 'disconnected';
            default:
                return 'unknown';
        }
    }
}

// Utility function to create horizon with WebSocket in one call
function createHorizonWithWebSocket(canvasId, wsUrl, options = {}) {
    const horizonOptions = options.horizon || {};
    const wsOptions = options.websocket || {};
    
    const horizon = new ArtificialHorizon(canvasId, horizonOptions);
    const wsClient = new ArtificialHorizonWebSocket(horizon, wsUrl, wsOptions);
    
    return {
        horizon: horizon,
        websocket: wsClient
    };
}
