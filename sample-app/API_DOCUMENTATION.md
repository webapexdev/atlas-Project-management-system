# Project Management API Documentation

This document describes all available API endpoints in the Project Management System. All endpoints are mocked and use in-memory storage.

## Table of Contents

- [Authentication](#authentication)
- [Projects](#projects)
- [Tasks](#tasks)
- [Team](#team)
- [Dashboard](#dashboard)
- [Settings](#settings)

---

## Authentication

### POST /api/auth/login

Login with email and password.

**Request Body:**
```json
{
  "email": "string",
  "password": "string"
}
```

**Mock Credentials:**
- Email: Any valid email
- Password: `password123`

**Response (200):**
```json
{
  "user": {
    "id": "string",
    "name": "string",
    "email": "string",
    "role": "admin" | "manager" | "user",
    "avatar": "string",
    "department": "string",
    "jobTitle": "string",
    "phone": "string",
    "createdAt": "Date",
    "lastLogin": "Date"
  },
  "token": "string",
  "expiresAt": "Date"
}
```

**Errors:**
- 400: Missing email or password
- 401: Invalid credentials

---

### POST /api/auth/logout

Logout the current user.

**Response (200):**
```json
{
  "success": true
}
```

---

### GET /api/auth/session

Get the current user session.

**Response (200):**
```json
{
  "user": { /* User object */ },
  "token": "string",
  "expiresAt": "Date"
}
```

Returns `null` if no active session or session expired.

---

### PUT /api/auth/profile

Update the current user's profile.

**Request Body:**
```json
{
  "name": "string",
  "phone": "string",
  "department": "string",
  "jobTitle": "string"
}
```

**Response (200):**
```json
{
  /* Updated User object */
}
```

**Errors:**
- 401: Not authenticated

---

## Projects

### GET /api/projects

Get a paginated list of projects with optional filtering and sorting.

**Query Parameters:**
- `page` (number): Page number (default: 1)
- `pageSize` (number): Items per page (default: 10)
- `sortField` (string): Field to sort by
- `sortOrder` ('asc' | 'desc'): Sort direction
- `status` (string): Comma-separated statuses ('planning', 'in-progress', 'on-hold', 'completed', 'cancelled')
- `priority` (string): Comma-separated priorities ('low', 'medium', 'high', 'urgent')
- `managerId` (string): Filter by manager ID
- `search` (string): Search in name, description, manager name

**Response (200):**
```json
{
  "data": [
    {
      "id": "string",
      "name": "string",
      "description": "string",
      "status": "string",
      "priority": "string",
      "startDate": "Date",
      "endDate": "Date",
      "budget": "number",
      "progress": "number",
      "managerId": "string",
      "managerName": "string",
      "teamMemberIds": ["string"],
      "createdAt": "Date",
      "updatedAt": "Date"
    }
  ],
  "pagination": {
    "page": "number",
    "pageSize": "number",
    "total": "number",
    "totalPages": "number"
  }
}
```

---

### GET /api/projects/[id]

Get a single project by ID.

**Response (200):**
```json
{
  /* Project object */
}
```

**Errors:**
- 404: Project not found

---

### POST /api/projects

Create a new project.

**Request Body:**
```json
{
  "name": "string",
  "description": "string",
  "status": "planning" | "in-progress" | "on-hold" | "completed" | "cancelled",
  "priority": "low" | "medium" | "high" | "urgent",
  "startDate": "string",
  "endDate": "string",
  "budget": "number",
  "managerId": "string",
  "teamMemberIds": ["string"]
}
```

**Response (201):**
```json
{
  /* Created Project object */
}
```

---

### PUT /api/projects/[id]

Update an existing project.

**Request Body:**
```json
{
  /* Partial Project object */
}
```

**Response (200):**
```json
{
  /* Updated Project object */
}
```

**Errors:**
- 404: Project not found

---

### DELETE /api/projects/[id]

Delete a project.

**Response (200):**
```json
{
  "success": true
}
```

**Errors:**
- 404: Project not found

---

### GET /api/projects/stats

Get project statistics.

**Response (200):**
```json
{
  "total": "number",
  "byStatus": {
    "planning": "number",
    "in-progress": "number",
    "on-hold": "number",
    "completed": "number",
    "cancelled": "number"
  },
  "byPriority": {
    "low": "number",
    "medium": "number",
    "high": "number",
    "urgent": "number"
  }
}
```

---

## Tasks

### GET /api/tasks

Get a paginated list of tasks with optional filtering and sorting.

**Query Parameters:**
- `page` (number): Page number (default: 1)
- `pageSize` (number): Items per page (default: 20)
- `sortField` (string): Field to sort by
- `sortOrder` ('asc' | 'desc'): Sort direction
- `status` (string): Comma-separated statuses ('todo', 'in-progress', 'blocked', 'in-review', 'done')
- `priority` (string): Comma-separated priorities ('low', 'medium', 'high', 'urgent')
- `projectId` (string): Filter by project ID
- `assigneeId` (string): Filter by assignee ID
- `tags` (string): Comma-separated tags
- `search` (string): Search in title, description, project name

**Response (200):**
```json
{
  "data": [
    {
      "id": "string",
      "title": "string",
      "description": "string",
      "status": "string",
      "priority": "string",
      "projectId": "string",
      "projectName": "string",
      "assigneeId": "string",
      "assigneeName": "string",
      "assigneeAvatar": "string",
      "dueDate": "Date",
      "tags": ["string"],
      "createdAt": "Date",
      "updatedAt": "Date",
      "createdBy": "string"
    }
  ],
  "pagination": {
    "page": "number",
    "pageSize": "number",
    "total": "number",
    "totalPages": "number"
  }
}
```

---

### GET /api/tasks/[id]

Get a single task by ID.

**Response (200):**
```json
{
  /* Task object */
}
```

**Errors:**
- 404: Task not found

---

### POST /api/tasks

Create a new task.

**Request Body:**
```json
{
  "title": "string",
  "description": "string",
  "status": "todo" | "in-progress" | "blocked" | "in-review" | "done",
  "priority": "low" | "medium" | "high" | "urgent",
  "projectId": "string",
  "assigneeId": "string",
  "dueDate": "string",
  "tags": ["string"]
}
```

**Response (201):**
```json
{
  /* Created Task object */
}
```

---

### PUT /api/tasks/[id]

Update an existing task.

**Request Body:**
```json
{
  /* Partial Task object */
}
```

**Response (200):**
```json
{
  /* Updated Task object */
}
```

**Errors:**
- 404: Task not found

---

### DELETE /api/tasks/[id]

Delete a task.

**Response (200):**
```json
{
  "success": true
}
```

**Errors:**
- 404: Task not found

---

### GET /api/tasks/stats

Get task statistics.

**Response (200):**
```json
{
  "total": "number",
  "byStatus": {
    "todo": "number",
    "in-progress": "number",
    "blocked": "number",
    "in-review": "number",
    "done": "number"
  },
  "byPriority": {
    "low": "number",
    "medium": "number",
    "high": "number",
    "urgent": "number"
  }
}
```

---

## Team

### GET /api/team

Get a paginated list of team members with optional search.

**Query Parameters:**
- `page` (number): Page number (default: 1)
- `pageSize` (number): Items per page (default: 20)
- `search` (string): Search in name, email, department, role

**Response (200):**
```json
{
  "data": [
    {
      "id": "string",
      "userId": "string",
      "name": "string",
      "email": "string",
      "avatar": "string",
      "role": "developer" | "designer" | "manager" | "qa" | "product",
      "department": "string",
      "status": "active" | "inactive",
      "projectIds": ["string"],
      "joinedAt": "Date"
    }
  ],
  "pagination": {
    "page": "number",
    "pageSize": "number",
    "total": "number",
    "totalPages": "number"
  }
}
```

**Note:** Requires Manager or Admin role (enforced in component, not API).

---

### GET /api/team/[id]

Get a single team member by ID.

**Response (200):**
```json
{
  /* TeamMember object */
}
```

**Errors:**
- 404: Team member not found

---

### POST /api/team

Create a new team member.

**Request Body:**
```json
{
  "userId": "string",
  "role": "developer" | "designer" | "manager" | "qa" | "product",
  "department": "string",
  "status": "active" | "inactive"
}
```

**Response (201):**
```json
{
  /* Created TeamMember object */
}
```

**Errors:**
- 404: User not found

---

### PUT /api/team/[id]

Update an existing team member.

**Request Body:**
```json
{
  /* Partial TeamMemberFormData */
}
```

**Response (200):**
```json
{
  /* Updated TeamMember object */
}
```

**Errors:**
- 404: Team member not found

---

### DELETE /api/team/[id]

Delete a team member.

**Response (200):**
```json
{
  "success": true
}
```

**Errors:**
- 404: Team member not found

---

## Dashboard

### GET /api/dashboard

Get dashboard data including KPIs, charts, activities, and upcoming deadlines.

**Response (200):**
```json
{
  "stats": {
    "totalProjects": {
      "label": "string",
      "value": "number",
      "change": "number",
      "trend": "up" | "down" | "neutral",
      "icon": "string"
    },
    "activeTasks": { /* Same structure */ },
    "teamMembers": { /* Same structure */ },
    "completionRate": { /* Same structure */ }
  },
  "projectStatusDistribution": [
    {
      "status": "string",
      "count": "number",
      "percentage": "number"
    }
  ],
  "taskPriorityDistribution": [
    {
      "priority": "string",
      "count": "number"
    }
  ],
  "recentActivities": [
    {
      "id": "string",
      "type": "project" | "task" | "user",
      "action": "string",
      "user": "string",
      "userAvatar": "string",
      "target": "string",
      "timestamp": "Date"
    }
  ],
  "upcomingDeadlines": [
    {
      /* Task objects with due dates in next 7 days */
    }
  ]
}
```

---

## Settings

### GET /api/settings

Get all user settings.

**Response (200):**
```json
{
  "profile": {
    "name": "string",
    "email": "string",
    "phone": "string",
    "department": "string",
    "jobTitle": "string",
    "bio": "string"
  },
  "preferences": {
    "language": "string",
    "timezone": "string",
    "dateFormat": "string",
    "timeFormat": "12h" | "24h",
    "theme": "light" | "dark" | "system"
  },
  "notifications": {
    "email": {
      "projectUpdates": "boolean",
      "taskAssignments": "boolean",
      "deadlineReminders": "boolean",
      "teamMentions": "boolean"
    },
    "inApp": {
      "projectUpdates": "boolean",
      "taskAssignments": "boolean",
      "deadlineReminders": "boolean",
      "teamMentions": "boolean"
    },
    "digest": {
      "enabled": "boolean",
      "frequency": "daily" | "weekly" | "monthly"
    }
  }
}
```

---

### PUT /api/settings/profile

Update user profile settings.

**Request Body:**
```json
{
  "name": "string",
  "phone": "string",
  "department": "string",
  "jobTitle": "string",
  "bio": "string"
}
```

**Response (200):**
```json
{
  /* Updated profile object */
}
```

---

### PUT /api/settings/preferences

Update user preference settings.

**Request Body:**
```json
{
  "language": "string",
  "timezone": "string",
  "dateFormat": "string",
  "timeFormat": "12h" | "24h",
  "theme": "light" | "dark" | "system"
}
```

**Response (200):**
```json
{
  /* Updated preferences object */
}
```

---

### PUT /api/settings/notifications

Update notification preference settings.

**Request Body:**
```json
{
  "email": {
    "projectUpdates": "boolean",
    "taskAssignments": "boolean",
    "deadlineReminders": "boolean",
    "teamMentions": "boolean"
  },
  "inApp": {
    "projectUpdates": "boolean",
    "taskAssignments": "boolean",
    "deadlineReminders": "boolean",
    "teamMentions": "boolean"
  },
  "digest": {
    "enabled": "boolean",
    "frequency": "daily" | "weekly" | "monthly"
  }
}
```

**Response (200):**
```json
{
  /* Updated notifications object */
}
```

---

## Notes

1. **In-Memory Storage**: All data is stored in memory and will reset when the server restarts or in serverless environments on cold starts.

2. **Date Handling**: All date fields are returned as ISO 8601 strings from the API. The service layer converts them back to JavaScript Date objects.

3. **Error Responses**: All error responses follow this format:
   ```json
   {
     "error": "Error message description"
   }
   ```

4. **Authentication**: The session is stored both in memory (server-side) and localStorage (client-side). The client prefers localStorage for session persistence across page refreshes.

5. **Role-Based Access**: Team management endpoints require Manager or Admin role (enforced at the component level, not the API level).

6. **Mock Credentials**: For authentication, use any email address with the password `password123`. See [app/services/mock-data/users.ts](app/services/mock-data/users.ts) for available test accounts with different roles.
