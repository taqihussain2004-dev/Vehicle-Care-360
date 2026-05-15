# 🎨 Visual Diagrams - Frontend-Backend Integration

Visual guides to understand the architecture and data flow.

---

## 🏗️ System Architecture

```
┌───────────────────────────────────────────────────────────────┐
│                    YOUR APPLICATION                          │
├───────────────────────────────────────────────────────────────┤
│                                                               │
│  ┌─────────────────────────┐    ┌──────────────────────────┐│
│  │   REACT FRONTEND        │    │   NODE.JS BACKEND        ││
│  │  localhost:5173         │    │  localhost:3000          ││
│  │                         │    │                          ││
│  │ ┌────────────────────┐  │    │ ┌────────────────────┐   ││
│  │ │ React Components   │  │    │ │ Express Routes     │   ││
│  │ │                    │  │    │ │ /api/users         │   ││
│  │ │ • UsersList        │  │    │ │ /api/vehicles      │   ││
│  │ │ • AddUserForm      │  │    │ │ /api/services      │   ││
│  │ │ • VehicleManager   │  │    │ └────────────────────┘   ││
│  │ └────────────────────┘  │    │           ↓              ││
│  │           ↓              │    │ ┌────────────────────┐   ││
│  │ ┌────────────────────┐  │    │ │ Controllers        │   ││
│  │ │ API Service Layer  │  │    │ │ userController     │   ││
│  │ │ (api.js)           │  │    │ │ vehicleController  │   ││
│  │ │                    │  │    │ │ serviceController  │   ││
│  │ │ ✓ getUsers()       │  │    │ └────────────────────┘   ││
│  │ │ ✓ createUser()     │  │    │           ↓              ││
│  │ │ ✓ updateUser()     │  │    │ ┌────────────────────┐   ││
│  │ │ ✓ deleteUser()     │  │    │ │ MySQL Database     │   ││
│  │ │ (+ vehicles, etc)  │  │    │ │                    │   ││
│  │ └────────────────────┘  │    │ │ • users table      │   ││
│  │           ↓              │    │ │ • vehicles table   │   ││
│  │ ┌────────────────────┐  │    │ │ • services table   │   ││
│  │ │ axios (HTTP lib)   │  │    │ └────────────────────┘   ││
│  │ └────────────────────┘  │    │                          ││
│  └─────────────────────────┘    └──────────────────────────┘│
│           ↓       ↑                                          │
│           │       │                                          │
│           └───────────────────────────────────────────────┘  │
│                   HTTP Requests                              │
│                   (with CORS enabled)                        │
│                                                              │
└───────────────────────────────────────────────────────────────┘
```

---

## 🔄 Data Flow - Step by Step

### Example: Fetching Users

```
USER CLICKS BUTTON
        ↓
REACT COMPONENT (UsersList.tsx)
        ↓
useEffect Hook Fires
        ↓
fetchUsers() Function Called
        ↓
await getUsers() 
        ↓
API SERVICE (api.js)
    ├─ Create axios instance
    ├─ Add auth token (if exists)
    ├─ Make GET request
    └─ Handle response
        ↓
NETWORK REQUEST
    GET http://localhost:3000/api/users
        ↓
EXPRESS BACKEND (server.js)
    ├─ CORS middleware checks request ✓
    ├─ Route matches /api/users ✓
    └─ Calls userController.getAll()
        ↓
CONTROLLER (userController.js)
    ├─ Query database
    ├─ SELECT * FROM users
    └─ Return results
        ↓
DATABASE (MySQL)
    ├─ Looks up users table
    ├─ Returns all user records
    └─ [{ id: 1, name: 'John' }, ...]
        ↓
RESPONSE (JSON)
    HTTP 200 OK
    Body: [{ id: 1, name: 'John', email: '...' }, ...]
        ↓
FRONTEND (api.js)
    ├─ Receive response
    ├─ Check status code 200 ✓
    ├─ Extract data
    └─ Return to component
        ↓
COMPONENT (UsersList.tsx)
    ├─ setUsers(data)
    ├─ setLoading(false)
    └─ Trigger re-render
        ↓
UI RENDERS
    ┌──────────────────────┐
    │ Users                │
    ├──────────────────────┤
    │ ID | Name | Actions  │
    ├──────────────────────┤
    │ 1  | John | [Delete] │
    │ 2  | Jane | [Delete] │
    └──────────────────────┘
        ↓
COMPLETE ✅
```

---

## 📝 Form Submission Flow

```
USER FILLS FORM
    ├─ Email: john@example.com
    ├─ Name: John Doe
    └─ Password: secret123
        ↓
USER CLICKS "CREATE" BUTTON
        ↓
handleSubmit() Fires
        ↓
VALIDATION
    ├─ Check email not empty ✓
    ├─ Check name not empty ✓
    ├─ Check password not empty ✓
    └─ All valid ✓
        ↓
SET LOADING = true
    (Show "Creating..." button)
        ↓
await createUser(formData)
        ↓
API SERVICE (api.js)
    ├─ Create axios instance
    ├─ Make POST request
    ├─ Include form data in body:
    │  {
    │    email: 'john@example.com',
    │    name: 'John Doe',
    │    password: 'secret123'
    │  }
    └─ Send request
        ↓
NETWORK REQUEST
    POST http://localhost:3000/api/users
    Headers: { 'Content-Type': 'application/json' }
    Body: { email, name, password }
        ↓
EXPRESS BACKEND
    ├─ CORS check ✓
    ├─ Route matches POST /api/users ✓
    └─ Calls userController.create()
        ↓
CONTROLLER
    ├─ Receive data
    ├─ Validate input
    ├─ Hash password with bcrypt
    ├─ Query: INSERT INTO users ...
    └─ Return created user
        ↓
DATABASE
    ├─ Insert new row
    ├─ users table:
    │  id: 5
    │  email: john@example.com
    │  name: John Doe
    │  password_hash: $2b$10$...
    └─ Return success
        ↓
RESPONSE
    HTTP 201 Created
    Body: {
      id: 5,
      email: 'john@example.com',
      name: 'John Doe',
      createdAt: '2024-04-24'
    }
        ↓
COMPONENT RECEIVES RESPONSE
    ├─ setLoading(false)
    ├─ setSuccess(true)
    ├─ Clear form fields
    └─ Show success message
        ↓
UI UPDATES
    "✓ User created successfully!"
        ↓
COMPLETE ✅
```

---

## 🗂️ File Structure & Relationships

```
Frontend (React)
├─ Component
│  └─ imports { getUsers } from api.js
│     ├─ Calls getUsers()
│     ├─ Gets Promise
│     └─ Updates component state
│
└─ API Service (api.js)
   ├─ Creates axios instance
   │  └─ baseURL: http://localhost:3000/api
   │
   ├─ Request Interceptor
   │  └─ Adds auth token to headers
   │
   ├─ Response Interceptor
   │  └─ Handles errors
   │
   └─ CRUD Functions
      ├─ getUsers() → GET /users
      ├─ createUser() → POST /users
      ├─ updateUser() → PUT /users/{id}
      └─ deleteUser() → DELETE /users/{id}

Backend (Express)
├─ server.js
│  ├─ CORS middleware ✅
│  ├─ Routes
│  │  ├─ /api/users → userRoutes
│  │  ├─ /api/vehicles → vehicleRoutes
│  │  └─ /api/services → serviceRoutes
│  └─ listens on :3000
│
├─ routes/users.js
│  ├─ GET / → getAll
│  ├─ GET /:id → getOne
│  ├─ POST / → create
│  ├─ PUT /:id → update
│  └─ DELETE /:id → delete
│
├─ controllers/userController.js
│  ├─ getAll() → Query DB
│  ├─ getOne() → Query DB
│  ├─ create() → Insert DB
│  ├─ update() → Update DB
│  └─ delete() → Delete DB
│
└─ Database (MySQL)
   ├─ users table
   ├─ vehicles table
   └─ services table
```

---

## 🔀 HTTP Request/Response Cycle

```
FRONTEND                          BACKEND
   │                                 │
   │  GET /api/users                 │
   ├────────────────────────────────→│
   │                           Parse Request
   │                                 │
   │                          Query Database
   │                                 │
   │  HTTP 200 OK                    │
   │  [{ id: 1, ... }]               │
   │←────────────────────────────────┤
   │                                 │
   Process Response                  │
   Update State                      │
   Re-render UI                      │
   │                                 │


FRONTEND                          BACKEND
   │                                 │
   │  POST /api/users                │
   │  {email, name, password}        │
   ├────────────────────────────────→│
   │                           Parse Request
   │                           Validate Data
   │                           Hash Password
   │                        Insert to Database
   │                                 │
   │  HTTP 201 Created               │
   │  {id, email, name, ...}         │
   │←────────────────────────────────┤
   │                                 │
   Process Response                  │
   Show Success Message              │
   Clear Form                        │
   │                                 │


FRONTEND                          BACKEND
   │                                 │
   │  PUT /api/users/5               │
   │  {name: "Updated"}              │
   ├────────────────────────────────→│
   │                           Parse Request
   │                           Verify ID Exists
   │                           Update Database
   │                                 │
   │  HTTP 200 OK                    │
   │  {id: 5, name: "Updated", ...}  │
   │←────────────────────────────────┤
   │                                 │
   Process Response                  │
   Update State                      │
   │                                 │


FRONTEND                          BACKEND
   │                                 │
   │  DELETE /api/users/5            │
   ├────────────────────────────────→│
   │                           Parse Request
   │                           Verify ID Exists
   │                           Delete from Database
   │                                 │
   │  HTTP 200 OK                    │
   │  {message: "Deleted"}           │
   │←────────────────────────────────┤
   │                                 │
   Remove from State                 │
   Update UI                         │
   │                                 │
```

---

## 🎯 Component Lifecycle with API

```
COMPONENT MOUNTS
        ↓
useEffect Hook Runs
(dependency array empty)
        ↓
fetchData() Function Called
        ↓
Set loading = true
Set error = null
        ↓
await apiFunction()
        ↓
TRY ✓
├─ Data received
├─ Set state with data
├─ Set loading = false
└─ Component re-renders
        ↓
       OR
        ↓
CATCH ✗
├─ Error caught
├─ Set error message
├─ Set loading = false
└─ Component re-renders
        ↓
FINALLY
├─ Set loading = false
├─ Clean up if needed
└─ Component renders

        ↓
RENDER OUTPUT

if (loading) → Show spinner
else if (error) → Show error
else if (!data) → Show empty state
else → Show success with data
```

---

## 🛡️ CORS Handshake

```
BROWSER
  │
  │  1. Preflight Request (automatic)
  │     OPTIONS /api/users
  │     Origin: http://localhost:5173
  │
  ├─────────────────────────────────────────→ SERVER
  │
  │                              2. Check CORS Config
  │                              ✓ Origin allowed?
  │                              ✓ Method allowed?
  │                              ✓ Headers allowed?
  │
  │  3. Preflight Response
  │     Access-Control-Allow-Origin: http://localhost:5173
  │     Access-Control-Allow-Methods: GET, POST, PUT, DELETE
  │     Access-Control-Allow-Headers: Content-Type
  │
  │←─────────────────────────────────────────── SERVER
  │
  │  4. Actual Request
  │     GET /api/users
  │
  ├─────────────────────────────────────────→ SERVER
  │
  │                              5. Process Request
  │
  │  6. Response
  │     HTTP 200 OK
  │     [{ ... }]
  │
  │←─────────────────────────────────────────── SERVER
  │
  ✅ CORS check passed, data received
```

---

## 🔑 Key Concepts Map

```
┌─────────────────────────────────────────────┐
│        FRONTEND-BACKEND COMMUNICATION       │
├─────────────────────────────────────────────┤
│                                             │
│  HTTP Methods                               │
│  ├─ GET    Read data from server           │
│  ├─ POST   Send new data to server         │
│  ├─ PUT    Update existing data on server  │
│  └─ DELETE Remove data from server         │
│                                             │
│  Status Codes                               │
│  ├─ 200 OK                  Success         │
│  ├─ 201 Created             Resource made  │
│  ├─ 400 Bad Request         Invalid input  │
│  ├─ 404 Not Found           Resource missing
│  ├─ 401 Unauthorized        Auth failed    │
│  └─ 500 Server Error        Backend issue  │
│                                             │
│  async/await                                │
│  ├─ async - function returns Promise       │
│  ├─ await - wait for Promise to resolve    │
│  └─ try/catch - handle errors              │
│                                             │
│  State Management                           │
│  ├─ useState - React state                 │
│  ├─ setData - update state                 │
│  └─ Re-render - when state changes         │
│                                             │
│  CORS                                       │
│  ├─ Cross-Origin Resource Sharing          │
│  ├─ Browser security feature               │
│  └─ Backend must allow frontend origin     │
│                                             │
└─────────────────────────────────────────────┘
```

---

## 📊 State Management Pattern

```
Component Mounts
        ↓
┌─────────────────────────────────────┐
│  INITIAL STATE:                     │
│  data = []                          │
│  loading = true                     │
│  error = null                       │
└─────────────────────────────────────┘
        ↓
API Call Starts
        ↓
┌─────────────────────────────────────┐
│  LOADING STATE:                     │
│  data = []                          │
│  loading = true ✓                   │
│  error = null                       │
│  UI: Shows spinner                  │
└─────────────────────────────────────┘
        ↓
   ┌────────────────────────┐
   │ Response Received      │
   └────────────────────────┘
   /                            \
  /                              \
✓ SUCCESS                    ✗ ERROR
  │                              │
  ↓                              ↓
┌──────────────────┐    ┌──────────────────┐
│ SUCCESS STATE:   │    │ ERROR STATE:     │
│ data = [{...}]   │    │ data = []        │
│ loading = false  │    │ loading = false  │
│ error = null     │    │ error = "msg" ✗  │
│                  │    │                  │
│ UI: Shows data   │    │ UI: Shows error  │
└──────────────────┘    └──────────────────┘
```

---

## 🎓 Learning Path Visualization

```
START
  │
  ├─→ Understand Basic Concept
  │   └─ How Frontend & Backend talk
  │
  ├─→ Install Dependencies
  │   └─ npm install (axios)
  │
  ├─→ Enable CORS
  │   └─ Add to server.js
  │
  ├─→ Create API Service
  │   └─ api.js with all functions
  │
  ├─→ Study Example 1
  │   └─ UsersList.tsx (Fetch pattern)
  │
  ├─→ Study Example 2
  │   └─ AddUserForm.tsx (Create pattern)
  │
  ├─→ Study Example 3
  │   └─ VehicleManager.tsx (Full CRUD)
  │
  ├─→ Build Your Component
  │   ├─ Copy example
  │   ├─ Change API functions
  │   └─ Adjust UI
  │
  ├─→ Test Everything
  │   ├─ Fetch works?
  │   ├─ Create works?
  │   ├─ Update works?
  │   └─ Delete works?
  │
  └─→ PRODUCTION READY ✅
      ├─ Add authentication (JWT)
      ├─ Add pagination
      ├─ Add validation
      ├─ Add error boundaries
      └─ Deploy!
```

---

## 📌 Quick Reference Icons

```
✅ Working / Configured
❌ Not working / Error
🔄 In progress / Loading
⚠️ Warning / Check
📝 Documentation
💻 Code
🔧 Configuration
🗂️ File/Folder
→ Process flow
```

---

**Use these diagrams as reference while building!**
