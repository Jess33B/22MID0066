# Campus Notification System Design

## Overview
Campus notification platform where students receive real-time updates for Placements, Events, and Results.

## Architecture

### Components
1. **Logging Middleware** - Reusable logging service
2. **Backend Service** - Flask API with priority queue logic
3. **Frontend Application** - Next.js with Material UI

## Stage 1: Priority Inbox

### Priority Logic
- Placement > Result > Event
- Latest timestamp within same priority

### Data Structure
- Max-heap using Python's heapq module
- Score: (priority, timestamp) where priority is negated for max-heap behavior

### API Endpoints
- POST /register - User registration
- POST /auth - Get access token
- GET /notifications - Fetch all notifications with pagination and filter
- GET /notifications/priority - Fetch top N priority notifications

## Stage 2: Frontend

### Features
- All Notifications page with pagination
- Priority Inbox page with configurable N
- Filter by notification type
- Material UI components
- Responsive design

### Tech Stack
- Next.js 14
- React 18
- Material UI 5
- Flask (backend)

## Logging

### Middleware
- Log function: log(stack, level, package, message)
- Stacks: backend, frontend
- Levels: debug, info, warn, error, fatal
- Packages: cache, controller, cron_job, db, domain

### Usage
```python
from logger import logger
logger.log("backend", "info", "controller", "Message")
```

## Deployment
- Backend: http://localhost:5000
- Frontend: http://localhost:3000
