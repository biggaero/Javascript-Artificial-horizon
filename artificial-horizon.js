class ArtificialHorizon {
    constructor(canvasId, options = {}) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        
        // Default options
        this.options = {
            size: options.size || 300,
            backgroundColor: options.backgroundColor || '#87CEEB',
            groundColor: options.groundColor || '#8B4513',
            lineColor: options.lineColor || '#FFFFFF',
            textColor: options.textColor || '#FFFFFF',
            aircraftColor: options.aircraftColor || '#FFD700',
            ...options
        };
        
        // Set canvas size
        this.canvas.width = this.options.size;
        this.canvas.height = this.options.size;
        
        // Current attitude values
        this.pitch = 0; // degrees (-90 to +90)
        this.roll = 0;  // degrees (-180 to +180)
        
        // Draw initial state
        this.draw();
    }
    
    updateAttitude(pitch, roll) {
        this.pitch = Math.max(-90, Math.min(90, pitch));
        this.roll = Math.max(-180, Math.min(180, roll));
        this.draw();
    }
    
    draw() {
        const ctx = this.ctx;
        const size = this.options.size;
        const centerX = size / 2;
        const centerY = size / 2;
        const radius = size * 0.45;
        
        // Clear canvas
        ctx.clearRect(0, 0, size, size);
        
        // Save context for transformations
        ctx.save();
        
        // Apply roll rotation
        ctx.translate(centerX, centerY);
        ctx.rotate(this.roll * Math.PI / 180);
        ctx.translate(-centerX, -centerY);
        
        // Calculate pitch offset
        const pitchOffset = (this.pitch / 90) * radius;
        
        // Draw sky (upper half)
        ctx.fillStyle = this.options.backgroundColor;
        ctx.fillRect(0, 0, size, centerY - pitchOffset);
        
        // Draw ground (lower half)
        ctx.fillStyle = this.options.groundColor;
        ctx.fillRect(0, centerY - pitchOffset, size, size);
        
        // Draw horizon line
        ctx.strokeStyle = this.options.lineColor;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(0, centerY - pitchOffset);
        ctx.lineTo(size, centerY - pitchOffset);
        ctx.stroke();
        
        // Draw pitch ladder
        this.drawPitchLadder(ctx, centerX, centerY, radius, pitchOffset);
        
        // Restore context
        ctx.restore();
        
        // Draw fixed aircraft symbol (not affected by roll)
        this.drawAircraftSymbol(ctx, centerX, centerY, radius);
        
        // Draw roll indicator
        this.drawRollIndicator(ctx, centerX, centerY, radius);
        
        // Draw outer ring
        this.drawOuterRing(ctx, centerX, centerY, radius);
    }
    
    drawPitchLadder(ctx, centerX, centerY, radius, pitchOffset) {
        ctx.strokeStyle = this.options.lineColor;
        ctx.fillStyle = this.options.textColor;
        ctx.lineWidth = 2;
        ctx.font = '12px Arial';
        ctx.textAlign = 'center';
        
        // Draw pitch lines every 10 degrees
        for (let pitch = -80; pitch <= 80; pitch += 10) {
            if (pitch === 0) continue; // Skip horizon line
            
            const y = centerY - pitchOffset - (pitch / 90) * radius;
            
            // Only draw if within visible area
            if (y > -50 && y < this.options.size + 50) {
                const lineWidth = Math.abs(pitch) % 20 === 0 ? 60 : 40;
                
                ctx.beginPath();
                ctx.moveTo(centerX - lineWidth/2, y);
                ctx.lineTo(centerX + lineWidth/2, y);
                ctx.stroke();
                
                // Draw pitch value
                if (Math.abs(pitch) % 20 === 0) {
                    ctx.fillText(Math.abs(pitch).toString(), centerX - lineWidth/2 - 20, y + 4);
                    ctx.fillText(Math.abs(pitch).toString(), centerX + lineWidth/2 + 20, y + 4);
                }
            }
        }
    }
    
    drawAircraftSymbol(ctx, centerX, centerY, radius) {
        ctx.strokeStyle = this.options.aircraftColor;
        ctx.fillStyle = this.options.aircraftColor;
        ctx.lineWidth = 3;
        
        // Center dot
        ctx.beginPath();
        ctx.arc(centerX, centerY, 4, 0, 2 * Math.PI);
        ctx.fill();
        
        // Wings
        const wingLength = 50;
        const wingWidth = 8;
        
        // Left wing
        ctx.beginPath();
        ctx.moveTo(centerX - wingLength, centerY);
        ctx.lineTo(centerX - 20, centerY);
        ctx.lineTo(centerX - 20, centerY - wingWidth);
        ctx.lineTo(centerX - wingLength, centerY - wingWidth);
        ctx.closePath();
        ctx.fill();
        
        // Right wing
        ctx.beginPath();
        ctx.moveTo(centerX + wingLength, centerY);
        ctx.lineTo(centerX + 20, centerY);
        ctx.lineTo(centerX + 20, centerY - wingWidth);
        ctx.lineTo(centerX + wingLength, centerY - wingWidth);
        ctx.closePath();
        ctx.fill();
    }
    
    drawRollIndicator(ctx, centerX, centerY, radius) {
        ctx.strokeStyle = this.options.lineColor;
        ctx.fillStyle = this.options.lineColor;
        ctx.lineWidth = 2;
        
        const outerRadius = radius + 20;
        const innerRadius = radius + 10;
        
        // Draw roll scale marks
        for (let angle = -60; angle <= 60; angle += 10) {
            const radian = (angle - 90) * Math.PI / 180;
            const cos = Math.cos(radian);
            const sin = Math.sin(radian);
            
            const x1 = centerX + innerRadius * cos;
            const y1 = centerY + innerRadius * sin;
            const x2 = centerX + outerRadius * cos;
            const y2 = centerY + outerRadius * sin;
            
            ctx.beginPath();
            ctx.moveTo(x1, y1);
            ctx.lineTo(x2, y2);
            ctx.stroke();
            
            // Draw major marks
            if (angle % 30 === 0) {
                ctx.font = '12px Arial';
                ctx.textAlign = 'center';
                ctx.fillText(Math.abs(angle).toString(), 
                    centerX + (outerRadius + 15) * cos, 
                    centerY + (outerRadius + 15) * sin + 4);
            }
        }
        
        // Draw roll pointer (triangle)
        const pointerRadian = (this.roll - 90) * Math.PI / 180;
        const pointerCos = Math.cos(pointerRadian);
        const pointerSin = Math.sin(pointerRadian);
        
        const pointerX = centerX + (radius + 5) * pointerCos;
        const pointerY = centerY + (radius + 5) * pointerSin;
        
        ctx.save();
        ctx.translate(pointerX, pointerY);
        ctx.rotate(pointerRadian + Math.PI/2);
        
        ctx.beginPath();
        ctx.moveTo(0, -8);
        ctx.lineTo(-6, 6);
        ctx.lineTo(6, 6);
        ctx.closePath();
        ctx.fill();
        
        ctx.restore();
    }
    
    drawOuterRing(ctx, centerX, centerY, radius) {
        ctx.strokeStyle = this.options.lineColor;
        ctx.lineWidth = 3;
        
        // Outer circle
        ctx.beginPath();
        ctx.arc(centerX, centerY, radius + 25, 0, 2 * Math.PI);
        ctx.stroke();
        
        // Inner instrument circle
        ctx.beginPath();
        ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI);
        ctx.stroke();
    }
}
