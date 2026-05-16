from flask import Flask, request, jsonify
from flask_cors import CORS
import requests
import heapq
from datetime import datetime
import sys
import os

sys.path.append(os.path.join(os.path.dirname(__file__), '..', 'logging-middleware'))
from logger import logger

app = Flask(__name__)
CORS(app)

NOTIFICATION_API = "http://4.224.186.213/evaluation-service/notifications"
AUTH_API = "http://4.224.186.213/evaluation-service/auth"
REGISTER_API = "http://4.224.186.213/evaluation-service/register"

PRIORITY = {"Placement": 3, "Result": 2, "Event": 1}

def get_top_notifications(notifications, n):
    if not notifications:
        return []
    
    heap = []
    for notif in notifications:
        priority = PRIORITY.get(notif.get("Type", ""), 0)
        timestamp = datetime.strptime(notif.get("Timestamp", ""), "%Y-%m-%d %H:%M:%S")
        heapq.heappush(heap, (-priority, timestamp, notif))
    
    return [heapq.heappop(heap)[2] for _ in range(min(n, len(heap)))]

@app.route('/register', methods=['POST'])
def register():
    try:
        response = requests.post(REGISTER_API, json=request.json, timeout=10)
        logger.log("backend", "info", "controller", "Registration request")
        return jsonify(response.json()), response.status_code
    except Exception as e:
        logger.log("backend", "error", "controller", str(e))
        return jsonify({"error": str(e)}), 500

@app.route('/auth', methods=['POST'])
def authenticate():
    try:
        response = requests.post(AUTH_API, json=request.json, timeout=10)
        logger.log("backend", "info", "controller", "Auth request")
        return jsonify(response.json()), response.status_code
    except Exception as e:
        logger.log("backend", "error", "controller", str(e))
        return jsonify({"error": str(e)}), 500

@app.route('/notifications', methods=['GET'])
def get_notifications():
    try:
        token = request.headers.get('Authorization')
        if not token:
            logger.log("backend", "warn", "controller", "Missing token")
            return jsonify({"error": "Missing token"}), 401
        
        limit = request.args.get('limit', 10, type=int)
        page = request.args.get('page', 1, type=int)
        notification_type = request.args.get('notification_type')
        
        headers = {"Authorization": token}
        params = {"notification_type": notification_type} if notification_type else {}
        
        response = requests.get(NOTIFICATION_API, headers=headers, params=params, timeout=10)
        notifications = response.json().get("notifications", [])
        
        if notification_type:
            notifications = [n for n in notifications if n.get("Type") == notification_type]
        
        start = (page - 1) * limit
        paginated = notifications[start:start + limit]
        
        logger.log("backend", "info", "controller", f"Fetched {len(paginated)} notifications")
        return jsonify({"notifications": paginated, "total": len(notifications), "page": page, "limit": limit}), 200
    except Exception as e:
        logger.log("backend", "error", "controller", str(e))
        return jsonify({"error": str(e)}), 500

@app.route('/notifications/priority', methods=['GET'])
def get_priority_notifications():
    try:
        token = request.headers.get('Authorization')
        if not token:
            return jsonify({"error": "Missing token"}), 401
        
        n = request.args.get('n', 10, type=int)
        headers = {"Authorization": token}
        response = requests.get(NOTIFICATION_API, headers=headers, timeout=10)
        notifications = response.json().get("notifications", [])
        
        top_n = get_top_notifications(notifications, n)
        logger.log("backend", "info", "controller", f"Top {n} priority notifications")
        return jsonify({"notifications": top_n, "total": len(top_n)}), 200
    except Exception as e:
        logger.log("backend", "error", "controller", str(e))
        return jsonify({"error": str(e)}), 500

if __name__ == '__main__':
    logger.log("backend", "info", "controller", "Server starting on port 5000")
    app.run(host='0.0.0.0', port=5000, debug=True)
