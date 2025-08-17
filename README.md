# Aircraft Artificial Horizon

A web-based aircraft artificial horizon instrument built with JavaScript, HTML5 Canvas, and WebSockets. This project provides a realistic visual representation of aircraft attitude (pitch and roll) that can be embedded in web applications and receive real-time data via WebSocket connections.

## Features

- **Realistic Attitude Display**: Accurate pitch and roll visualization with horizon line, pitch ladder, and roll indicator
- **WebSocket Integration**: Real-time data reception from external sources
- **Multiple Data Formats**: Supports various JSON data formats for flexibility
- **Test Mode**: Manual controls with sliders and animated patterns for testing
- **Responsive Design**: Works on desktop and mobile devices
- **Customizable Appearance**: Configurable colors, sizes, and styling
- **Auto-reconnection**: Robust WebSocket handling with automatic reconnection

## Project Structure

```
├── index.html                  # Main page with WebSocket connectivity
├── test.html                   # Test page with manual controls
├── artificial-horizon.js       # Core horizon instrument class
├── websocket-client.js         # WebSocket client functionality
├── artificial-horizon.css      # Styling and responsive design
└── README.md                   # This documentation
```

## Quick Start

### Basic Usage (HTML/PHP embedding)

1. Include the required files in your HTML or PHP page:

```html
<!DOCTYPE html>
<html>
<head>
    <link rel="stylesheet" href="artificial-horizon.css">
</head>
<body>
    <canvas id="horizonCanvas"></canvas>
    
    <script src="artificial-horizon.js"></script>
    <script>
        // Create and initialize the horizon
        const horizon = new ArtificialHorizon('horizonCanvas', {
            size: 300
        });
        
        // Update attitude manually
        horizon.updateAttitude(10, -15); // pitch: 10°, roll: -15°
    </script>
</body>
</html>
```

### WebSocket Integration

```javascript
// Include both scripts
<script src="artificial-horizon.js"></script>
<script src="websocket-client.js"></script>

<script>
    // Create horizon and WebSocket client in one call
    const instruments = createHorizonWithWebSocket('horizonCanvas', 'ws://localhost:8080');
    
    // Or create separately for more control
    const horizon = new ArtificialHorizon('horizonCanvas');
    const wsClient = new ArtificialHorizonWebSocket(horizon, 'ws://localhost:8080', {
        maxReconnectAttempts: 5,
        reconnectInterval: 3000,
        onConnectionChange: (status, event) => {
            console.log('Connection status:', status);
        }
    });
</script>
```

## WebSocket Data Formats

The instrument accepts attitude data in multiple JSON formats:

### Format 1: Direct pitch/roll
```json
{"pitch": 15.5, "roll": -10.2}
```

### Format 2: Nested attitude object
```json
{"attitude": {"pitch": 15.5, "roll": -10.2}}
```

### Format 3: Array format [pitch, roll]
```json
[15.5, -10.2]
```

### Format 4: Data array
```json
{"data": [15.5, -10.2]}
```

### Value Ranges
- **Pitch**: -90° to +90° (negative = nose down, positive = nose up)
- **Roll**: -180° to +180° (negative = left roll, positive = right roll)

## API Reference

### ArtificialHorizon Class

#### Constructor
```javascript
new ArtificialHorizon(canvasId, options)
```

**Parameters:**
- `canvasId` (string): ID of the HTML5 canvas element
- `options` (object): Configuration options

**Options:**
```javascript
{
    size: 300,                    // Canvas size in pixels
    backgroundColor: '#87CEEB',   // Sky color
    groundColor: '#8B4513',       // Ground color
    lineColor: '#FFFFFF',         // Line and text color
    textColor: '#FFFFFF',         // Text color
    aircraftColor: '#FFD700'      // Aircraft symbol color
}
```

#### Methods

##### `updateAttitude(pitch, roll)`
Updates the instrument attitude display.
- `pitch`: Pitch angle in degrees (-90 to +90)
- `roll`: Roll angle in degrees (-180 to +180)

##### `draw()`
Manually redraws the instrument (called automatically by updateAttitude).

### ArtificialHorizonWebSocket Class

#### Constructor
```javascript
new ArtificialHorizonWebSocket(horizonInstance, wsUrl, options)
```

**Parameters:**
- `horizonInstance`: Instance of ArtificialHorizon class
- `wsUrl` (string): WebSocket server URL
- `options` (object): Configuration options

**Options:**
```javascript
{
    maxReconnectAttempts: 5,      // Maximum reconnection attempts
    reconnectInterval: 3000,      // Milliseconds between reconnection attempts
    onConnectionChange: null,     // Callback for connection status changes
    onDataReceived: null,         // Callback for received data
    onError: null                 // Callback for errors
}
```

#### Methods

##### `connect()`
Manually initiate WebSocket connection.

##### `disconnect()`
Close WebSocket connection.

##### `reconnect()`
Disconnect and reconnect to WebSocket server.

##### `send(data)`
Send data to WebSocket server.
- `data`: Object to send (will be JSON stringified)

##### `getConnectionState()`
Returns current connection state: 'connecting', 'connected', 'closing', or 'disconnected'.

### Utility Functions

#### `createHorizonWithWebSocket(canvasId, wsUrl, options)`
Creates horizon and WebSocket client in one call.

**Returns:**
```javascript
{
    horizon: ArtificialHorizon,
    websocket: ArtificialHorizonWebSocket
}
```

## Examples

### Simple WebSocket Server (Node.js)
```javascript
const WebSocket = require('ws');
const wss = new WebSocket.Server({ port: 8080 });

wss.on('connection', function connection(ws) {
    console.log('Client connected');
    
    // Send simulated attitude data every 100ms
    const interval = setInterval(() => {
        const pitch = Math.sin(Date.now() / 1000) * 20;
        const roll = Math.cos(Date.now() / 800) * 45;
        
        ws.send(JSON.stringify({
            pitch: pitch,
            roll: roll
        }));
    }, 100);
    
    ws.on('close', () => {
        clearInterval(interval);
        console.log('Client disconnected');
    });
});

console.log('WebSocket server running on port 8080');
```

### PHP Integration
```php
<!DOCTYPE html>
<html>
<head>
    <title>Flight Data Display</title>
    <link rel="stylesheet" href="artificial-horizon.css">
</head>
<body>
    <h1>Aircraft Status - Flight <?php echo $flight_number; ?></h1>
    
    <div class="horizon-container">
        <canvas id="horizonCanvas"></canvas>
    </div>
    
    <script src="artificial-horizon.js"></script>
    <script src="websocket-client.js"></script>
    <script>
        const wsUrl = 'ws://<?php echo $websocket_server; ?>:<?php echo $websocket_port; ?>';
        const instruments = createHorizonWithWebSocket('horizonCanvas', wsUrl);
    </script>
</body>
</html>
```

## Testing

### Using the Test Page
1. Open `test.html` in your web browser
2. Use manual controls to adjust pitch and roll
3. Try preset patterns and animations
4. Test different configurations

### WebSocket Testing
1. Set up a WebSocket server (see example above)
2. Open `index.html` in your web browser
3. Enter your WebSocket URL and click "Connect"
4. Monitor the message log for connection status and data reception

## Browser Compatibility

- Chrome 4+
- Firefox 11+
- Safari 10+
- Edge 12+
- Mobile browsers with Canvas support

## Customization

### Custom Colors
```javascript
const horizon = new ArtificialHorizon('horizonCanvas', {
    size: 400,
    backgroundColor: '#4A90E2',  // Custom sky color
    groundColor: '#8B4513',       // Custom ground color
    lineColor: '#FFFFFF',         // Custom line color
    aircraftColor: '#FF6B35'      // Custom aircraft symbol color
});
```

### Custom Size
```javascript
const horizon = new ArtificialHorizon('horizonCanvas', {
    size: 500  // Large 500x500 pixel display
});
```

### CSS Customization
Modify `artificial-horizon.css` to change:
- Control panel styling
- Responsive breakpoints
- Color schemes
- Button and slider appearance

## Troubleshooting

### Common Issues

#### WebSocket Connection Fails
- Check that the WebSocket server is running
- Verify the WebSocket URL is correct
- Check browser console for specific error messages
- Ensure firewall/network allows WebSocket connections

#### Horizon Not Displaying
- Verify the canvas element exists with the correct ID
- Check that the CSS file is loaded
- Ensure JavaScript files are loaded in the correct order

#### Data Not Updating
- Verify WebSocket connection is established
- Check data format matches one of the supported formats
- Monitor the message log for parsing errors
- Verify pitch/roll values are within valid ranges

### Debug Mode
Enable browser developer tools to:
- Monitor WebSocket messages
- Check JavaScript console for errors
- Inspect network connections
- Debug custom implementations

## Performance Considerations

- The instrument redraws completely on each update
- For high-frequency updates (>60Hz), consider throttling
- Canvas size affects performance - larger canvases require more processing
- Mobile devices may need smaller canvas sizes for optimal performance

## License

This project is open source and available under the MIT License.

## Contributing

Feel free to submit issues, feature requests, or pull requests to improve this project.

## Version History

### v1.0.0
- Initial release
- Basic artificial horizon with pitch and roll display
- WebSocket integration
- Test mode with manual controls
- Responsive design
- Multiple data format support
