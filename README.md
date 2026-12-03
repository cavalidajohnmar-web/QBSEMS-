I’ll map the project structure and review the main entry files, then summarize the system and its likely purpose.

Read 
Completed with input: {
  "path": "C:\\Users\\johnmar.cavalida\\Downloads\\QBSEMS final"
}

Read 
Completed with input: {
  "path": "C:\\Users\\johnmar.cavalida\\Downloads\\QBSEMS final\\John Mar Folder\\index.html"
}

Find files matching `**/*.{html,css,js,php,json,sql,md,py}`

Read 
Completed with input: {
  "path": "C:\\Users\\johnmar.cavalida\\Downloads\\QBSEMS final\\John Mar Folder\\backend\\package.json"
}

Read 
Completed with input: {
  "path": "C:\\Users\\johnmar.cavalida\\Downloads\\QBSEMS final\\John Mar Folder\\backend\\server.js"
}

Read 
Completed with input: {
  "path": "C:\\Users\\johnmar.cavalida\\Downloads\\QBSEMS final\\John Mar Folder\\backend\\routes\\queue.js"
}

Read 
Completed with input: {
  "path": "C:\\Users\\johnmar.cavalida\\Downloads\\QBSEMS final\\John Mar Folder\\backend\\routes\\users.js"
}

Read 
Completed with input: {
  "path": "C:\\Users\\johnmar.cavalida\\Downloads\\QBSEMS final\\John Mar Folder\\query.sql"
}

Read 
Completed with input: {
  "path": "C:\\Users\\johnmar.cavalida\\Downloads\\QBSEMS final\\John Mar Folder\\Login Page\\Login.html"
}

Read 
Completed with input: {
  "path": "C:\\Users\\johnmar.cavalida\\Downloads\\QBSEMS final\\John Mar Folder\\Login Page\\Login.js"
}

Read 
Completed with input: {
  "path": "C:\\Users\\johnmar.cavalida\\Downloads\\QBSEMS final\\John Mar Folder\\Main Dashboard\\Dashboard.html"
}

Read , lines 1 to 260
Completed with input: {
  "path": "C:\\Users\\johnmar.cavalida\\Downloads\\QBSEMS final\\John Mar Folder\\queue-core.js",
  "view_range": [
    1,
    260
  ]
}

Read , lines 1 to 220
Completed with input: {
  "path": "C:\\Users\\johnmar.cavalida\\Downloads\\QBSEMS final\\John Mar Folder\\Issue Ticket\\Issue Ticket.html",
  "view_range": [
    1,
    220
  ]
}

Read , lines 1 to 220
Completed with input: {
  "path": "C:\\Users\\johnmar.cavalida\\Downloads\\QBSEMS final\\John Mar Folder\\Queue Management\\Queue Management.html",
  "view_range": [
    1,
    220
  ]
}

Read , lines 1 to 180
Completed with input: {
  "path": "C:\\Users\\johnmar.cavalida\\Downloads\\QBSEMS final\\John Mar Folder\\Reports\\Reports.html",
  "view_range": [
    1,
    180
  ]
}

Read , lines 1 to 180
Completed with input: {
  "path": "C:\\Users\\johnmar.cavalida\\Downloads\\QBSEMS final\\John Mar Folder\\System Settings\\Setting.html",
  "view_range": [
    1,
    180
  ]
}

Read , lines 1 to 180
Completed with input: {
  "path": "C:\\Users\\johnmar.cavalida\\Downloads\\QBSEMS final\\John Mar Folder\\Waiting Room Display - TV Monitor\\Waiting Room.html",
  "view_range": [
    1,
    180
  ]
}

Read , lines 1 to 220
Completed with input: {
  "path": "C:\\Users\\johnmar.cavalida\\Downloads\\QBSEMS final\\John Mar Folder\\Student Phone\\Phone.html",
  "view_range": [
    1,
    220
  ]
}

Read , lines 1 to 220
Completed with input: {
  "path": "C:\\Users\\johnmar.cavalida\\Downloads\\QBSEMS final\\John Mar Folder\\qbsems-nav.js",
  "view_range": [
    1,
    220
  ]
}

## What QBSEMS Is

**QBSEMS** stands for **Queue-Based School Enrollment Management System**. It is a web system for CTU–Ginatilan Extension Campus that manages student enrollment queues across:

- Registrar
- Nurse
- MIS

It helps staff issue ticket numbers, call students, monitor waiting areas, transfer students between offices, and generate reports.

The entry page redirects users to the login screen: `index.html`.

## Main Parts

### 1. Login and Staff Roles

The login page supports:

- Administrator
- Registrar Staff
- Nurse Staff
- MIS Staff

Staff accounts are normally verified through the backend using usernames and bcrypt-hashed passwords. See `Login.html` and `users.js`.

Navigation also restricts access and controls logout behavior in `qbsems-nav.js`.

### 2. Main Dashboard

The dashboard provides:

- Tickets currently being served
- Number of waiting students
- Tickets issued today
- Served versus unserved counts
- Office availability
- Links to issue tickets, reports, and the waiting-room display

See `Dashboard.html`.

### 3. Ticket Issuing

Staff can enter:

- Student name or ID
- Course or program
- Student type
- Priority status
- The offices the student must visit

A ticket remains one number as it moves through the Registrar, Nurse, and MIS. Its routing is managed by the shared queue engine. For example:

- `S-001`
- `S-002`
- `S-003`

The ticket page is `Issue Ticket.html`.

### 4. Queue Management

Staff use this screen to:

- Call the next student
- Recall an already called student
- Complete a student
- Skip or void a ticket
- Transfer a student to another office
- Change the office status

The screen is `Queue Management.html`.

### 5. Waiting Room TV Display

The TV page shows:

- The currently served ticket for each office
- The next waiting ticket
- Office location
- Number of waiting students
- Live updates

See `Waiting Room.html`.

### 6. Student Phone View

Students can enter or open their ticket number and view:

- Their current queue status
- Their location
- Estimated waiting time
- Whether it is their turn
- Live office status

See `Phone.html`.

### 7. Reports

The reports section tracks:

- Total queue volume
- Completed students
- Average waiting time
- Daily, weekly, or monthly activity
- Office-specific statistics
- Report export

See `Reports.html`.

### 8. System Settings

Administrators can configure:

- Enabled or disabled offices
- Office locations
- Queue numbering
- TV display settings
- Staff accounts
- Staff roles
- Queue reset behavior

See `Setting.html`.

## How the Queue Works

The shared queue engine is `queue-core.js`.

A ticket can move through a route such as:

**Registrar → Nurse → MIS**

Priority tickets are placed ahead of normal tickets. Every ticket maintains:

- Ticket number
- Current office
- Complete office route
- Current status
- Student name
- Course
- Issue time
- Call time
- Completion history

Actions include:

- `issue`
- `call`
- `recall`
- `finish`
- `transfer`
- `void`
- `reset`
- `setStat`
- `setLoc`
- `setEn`

## Technology Used

- **Frontend:** HTML, CSS, JavaScript
- **Backend:** Node.js and Express
- **Database:** MySQL
- **Authentication:** bcrypt password hashing
- **Server file:** `server.js`
- **Database configuration:** `database.js`

The database schema is described in `query.sql`. It includes users, students, offices, tickets, medical requirements, queue history, notifications, and system settings.

## Typical User Flow

1. Staff signs in.
2. Staff issues a ticket for a student.
3. Staff chooses which offices the student must visit.
4. The student watches the TV or phone page for their number.
5. Staff calls and serves the ticket.
6. The ticket advances to the next office.
7. The system records the completion.
8. Dashboard and reports update the queue totals.

## Important Implementation Note

The project currently has a **hybrid queue system**:

- When it is opened through Node.js, queue state is loaded from and saved to MySQL.
- When it is opened as standalone HTML files, it uses the browser's `localStorage`.
- The queue engine remains the same in both modes.

In the live backend, queue state is stored as JSON in `system_settings.queue_state`; the more detailed SQL queue tables exist but are not the primary source used for every live action yet.

