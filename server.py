#!/usr/bin/env python3
"""
Optimized HTTP server to run the drone loading page on port 8001
"""
import http.server
import socketserver
import os
import time
import urllib.parse
import socket
import subprocess

PORT = 8002

def get_local_ip():
    """Get this machine's local IP on the network (for same-WiFi access)."""
    try:
        # macOS: WiFi is usually en0
        out = subprocess.run(["ipconfig", "getifaddr", "en0"], capture_output=True, text=True, timeout=2)
        if out.returncode == 0 and out.stdout.strip():
            return out.stdout.strip()
    except (FileNotFoundError, subprocess.TimeoutExpired):
        pass
    try:
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        s.settimeout(0)
        s.connect(("8.8.8.8", 80))
        ip = s.getsockname()[0]
        s.close()
        return ip
    except Exception:
        return None

class MyHTTPRequestHandler(http.server.SimpleHTTPRequestHandler):
    def translate_path(self, path):
        # Decode URL-encoded paths to handle spaces in filenames
        path = urllib.parse.unquote(path)
        # Remove query string
        path = path.split('?')[0]
        
        # Get the base path from parent
        base_path = super().translate_path(path)
        
        # Check if file exists, if not try normalizing spaces
        if not os.path.exists(base_path) and os.path.basename(base_path):
            # Try replacing regular spaces with narrow no-break space before AM/PM
            dir_path = os.path.dirname(base_path)
            filename = os.path.basename(base_path)
            
            # Replace space before AM/PM with narrow no-break space
            if ' AM.png' in filename:
                filename = filename.replace(' AM.png', '\u202fAM.png')
            elif ' PM.png' in filename:
                filename = filename.replace(' PM.png', '\u202fPM.png')
            
            alt_path = os.path.join(dir_path, filename)
            if os.path.exists(alt_path):
                return alt_path
        
        return base_path
    
    def end_headers(self):
        # Get file extension
        path = self.path.split('?')[0]  # Remove query string
        ext = os.path.splitext(path)[1].lower()
        
        # Cache static assets (videos, images, CSS, JS) for better performance
        if ext in ['.mp4', '.mov', '.jpg', '.jpeg', '.png', '.gif', '.css', '.js', '.webm']:
            # Cache static assets for 1 hour
            self.send_header('Cache-Control', 'public, max-age=3600')
            # Enable range requests for videos (allows seeking and partial loading)
            if ext in ['.mp4', '.mov', '.webm']:
                self.send_header('Accept-Ranges', 'bytes')
                # Don't send content-length for videos to allow streaming
        else:
            # Don't cache HTML files
            self.send_header('Cache-Control', 'no-store, no-cache, must-revalidate')
        
        # Add CORS headers if needed
        self.send_header('Access-Control-Allow-Origin', '*')
        
        super().end_headers()
    
    def do_GET(self):
        # Start timing
        start_time = time.time()
        
        # Call parent method
        super().do_GET()
        
        # Log slow requests (over 1 second)
        elapsed = time.time() - start_time
        if elapsed > 1.0:
            print(f"⚠️  Slow request: {self.path} took {elapsed:.2f}s")
    
    def log_message(self, format, *args):
        # Only log errors, suppress normal requests for better performance
        if '404' in format % args or '500' in format % args:
            super().log_message(format, *args)

# Change to the directory containing this script
os.chdir(os.path.dirname(os.path.abspath(__file__)))

Handler = MyHTTPRequestHandler

with socketserver.TCPServer(("", PORT), Handler) as httpd:
    local_ip = get_local_ip()
    print(f"🚁 Drone Loading Page Server")
    print(f"━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━")
    print(f"✓ This device:  http://localhost:{PORT}")
    if local_ip:
        print(f"✓ Same WiFi:    http://{local_ip}:{PORT}")
        print(f"  → Share this link so others on your WiFi can open the site.")
    else:
        print(f"✓ Same WiFi:   (could not detect local IP)")
    print(f"✓ Press Ctrl+C to stop")
    print(f"━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━")
    httpd.serve_forever()
