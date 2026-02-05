const knob = document.getElementById('joystick-knob');
const base = document.getElementById('joystick-base');
const status = document.getElementById('connection-status');

// Setup NetworkTables
NetworkTables.addRobotConnectionListener((connected) => {
    status.innerText = connected ? "CONNECTED" : "DISCONNECTED";
    status.style.background = connected ? "green" : "red";
}, true);

const baseRect = base.getBoundingClientRect();
const centerX = baseRect.left + baseRect.width / 2;
const centerY = baseRect.top + baseRect.height / 2;
const maxLimit = baseRect.width / 2;
function applyDeadband(value) {
    const deadband = 0.05; // Ignore any movement less than 5%
    if (Math.abs(value) < deadband) return 0;
    return value;
}
function handleTouch(e) {
    if (e.touches.length > 0) {
        let touch = e.touches[0];
        
        // Calculate offset from center
        let dx = touch.clientX - centerX;
        let dy = touch.clientY - centerY;
        
        // Clamp the distance so the knob doesn't leave the base
        let distance = Math.sqrt(dx*dx + dy*dy);
        if (distance > maxLimit) {
            dx *= maxLimit / distance;
            dy *= maxLimit / distance;
        }

        // Move the visual knob
        knob.style.transform = `translate(${dx}px, ${dy}px)`;

        // Normalize to FRC range (-1.0 to 1.0)
        // Note: dy is inverted because in math 'up' is positive, but in screens 'down' is positive
        let xPower = applyDeadband(dx / maxLimit);
        let yPower = applyDeadband(-(dy / maxLimit));

        NetworkTables.putValue('/SmartDashboard/tabletX', xPower);
        NetworkTables.putValue('/SmartDashboard/tabletY', yPower);
        
        document.getElementById('val-x').innerText = xPower.toFixed(2);
        document.getElementById('val-y').innerText = yPower.toFixed(2);
    }
}

function resetJoystick() {
    knob.style.transform = `translate(0px, 0px)`;
    NetworkTables.putValue('/SmartDashboard/tabletX', 0);
    NetworkTables.putValue('/SmartDashboard/tabletY', 0);
}

base.addEventListener('touchmove', handleTouch);
base.addEventListener('touchend', resetJoystick);