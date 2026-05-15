# Command Reference & Checklists

## 🚀 Quick Commands

### Start Backend
```bash
cd vehiclecare360/backend
node server.js
```

### Start Frontend
```bash
cd "Vehicle Maintenance App (3)"
npm install
npm run dev
```

### Test Backend with curl

**Get all users**
```bash
curl http://localhost:3000/api/users
```

**Get single user**
```bash
curl http://localhost:3000/api/users/1
```

**Create user**
```bash
curl -X POST http://localhost:3000/api/users \
  -H "Content-Type: application/json" \
  -d '{"email":"john@example.com","name":"John Doe","password":"secure123"}'
```

**Update user**
```bash
curl -X PUT http://localhost:3000/api/users/1 \
  -H "Content-Type: application/json" \
  -d '{"name":"Updated Name"}'
```

**Delete user**
```bash
curl -X DELETE http://localhost:3000/api/users/1
```

**Same for vehicles:**
```bash
curl http://localhost:3000/api/vehicles
curl -X POST http://localhost:3000/api/vehicles \
  -H "Content-Type: application/json" \
  -d '{"make":"Toyota","model":"Camry","year":2022,"licensePlate":"ABC123"}'
```

---

## ✅ Setup Checklist

### Phase 1: Installation
- [ ] npm install run in frontend folder
- [ ] npm install run in backend folder (if needed)
- [ ] axios in package.json (frontend)

### Phase 2: Backend Configuration
- [ ] CORS enabled in server.js
- [ ] CORS allows origin: http://localhost:5173
- [ ] express.json() middleware present
- [ ] Routes defined: /api/users, /api/vehicles, /api/services

### Phase 3: Frontend Files
- [ ] API service created: src/app/services/api.js
- [ ] API service imports axios correctly
- [ ] API service has baseURL set to http://localhost:3000/api
- [ ] API service exports all CRUD functions

### Phase 4: Components
- [ ] Example components created in src/app/components/examples/
- [ ] Components import API functions correctly
- [ ] Components have loading state management
- [ ] Components have error state management

### Phase 5: Running
- [ ] Backend running on http://localhost:3000
- [ ] Frontend running on http://localhost:5173
- [ ] No CORS errors in browser console
- [ ] Can fetch data from backend

### Phase 6: Testing
- [ ] Can view users list
- [ ] Can create new user through form
- [ ] Can update user data
- [ ] Can delete user
- [ ] All operations show loading state
- [ ] Error messages display properly

---

## 🐛 Common Issues

### Issue 1: "Cannot GET http://localhost:3000/api/users"

**Checklist:**
- [ ] Backend server running? (`node server.js`)
- [ ] Port 3000 is free? (not used by another app)
- [ ] Backend routes defined? (check routes/ folder)
- [ ] Route starts with /api? (e.g., /api/users not just /users)

**Fix:**
```bash
# Kill process on port 3000
# Windows:
netstat -ano | findstr :3000
taskkill /PID {PID} /F

# Mac/Linux:
lsof -ti:3000 | xargs kill -9

# Then restart backend
node server.js
```

---

### Issue 2: CORS Error in Console

**Error message looks like:**
```
Access to XMLHttpRequest from origin 'http://localhost:5173' 
has been blocked by CORS policy
```

**Checklist:**
- [ ] CORS middleware in server.js? (before routes)
- [ ] Origin includes http://localhost:5173?
- [ ] Methods include GET, POST, PUT, DELETE?
- [ ] Headers include Content-Type?

**Check server.js:**
```javascript
const cors = require("cors");

app.use(cors({
  origin: ["http://localhost:5173"],
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE", "PATCH"],
  allowedHeaders: ["Content-Type", "Authorization"]
}));

app.use(express.json()); // MUST be after CORS
```

---

### Issue 3: API Returns 404

**Checklist:**
- [ ] Endpoint URL matches backend route?
- [ ] Backend route file exists?
- [ ] Router is mounted with app.use()?
- [ ] Route path is correct?

**Backend route setup:**
```javascript
// server.js
app.use('/api', userRoutes);
app.use('/api', vehicleRoutes);

// routes/users.js
router.get('/', getAllUsers);      // GET /api/users ✓
router.post('/', createUser);       // POST /api/users ✓
router.get('/:id', getUser);        // GET /api/users/1 ✓
router.put('/:id', updateUser);     // PUT /api/users/1 ✓
router.delete('/:id', deleteUser);  // DELETE /api/users/1 ✓
```

---

### Issue 4: Form Submits But Nothing Happens

**Checklist:**
- [ ] Check browser console for JavaScript errors (F12)
- [ ] Check Network tab to see if request was sent
- [ ] Check if response has status code 200
- [ ] Check backend console for errors

**Debug steps:**
```javascript
const handleSubmit = async (e) => {
  e.preventDefault();
  console.log("Form submitted");
  console.log("Form data:", formData);
  
  try {
    setLoading(true);
    console.log("Calling API...");
    const result = await createUser(formData);
    console.log("Response received:", result);
    setSuccess(true);
  } catch (err) {
    console.error("Error caught:", err);
    setError(err.message);
  } finally {
    setLoading(false);
  }
};
```

Then check console (F12) to see where it stops.

---

### Issue 5: axios Not Installed

**Error:**
```
Cannot find module 'axios'
```

**Fix:**
```bash
cd "Vehicle Maintenance App (3)"
npm install axios
```

Or already added to package.json, just run:
```bash
npm install
```

---

### Issue 6: Data Shows but UI Doesn't Update

**Checklist:**
- [ ] API returns correct data? (check Network tab in F12)
- [ ] setState is called with new data?
- [ ] Component re-renders after state change?
- [ ] Display logic is correct?

**Common mistake:**
```javascript
// ❌ WRONG - mutating original array
users.push(newUser);
setUsers(users); // Component won't re-render

// ✓ CORRECT - creating new array
setUsers([...users, newUser]);
```

---

## 🔍 Debugging with Browser DevTools

### 1. Open DevTools
```
Windows/Linux: F12 or Ctrl+Shift+I
Mac: Cmd+Option+I
```

### 2. Console Tab (JavaScript Errors)
- Shows all console.log() outputs
- Shows all errors in red
- Type commands to test code

### 3. Network Tab (API Requests)
- Shows all HTTP requests
- Shows request/response headers
- Shows request body and response data
- Check status: 200 = OK, 404 = Not Found, 500 = Server Error

### 4. Application Tab (Storage)
- Shows localStorage (where auth token is stored)
- Shows cookies
- Shows session storage

---

## 📋 Code Snippets to Copy

### Basic Fetch Pattern
```javascript
import { useState, useEffect } from 'react';
import { getUsers } from '../services/api';

export default function UserList() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const data = await getUsers();
        setUsers(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return <p>Loading...</p>;
  if (error) return <p>Error: {error}</p>;
  
  return (
    <ul>
      {users.map(u => <li key={u.id}>{u.name}</li>)}
    </ul>
  );
}
```

### Basic Form Pattern
```javascript
import { useState } from 'react';
import { createUser } from '../services/api';

export default function CreateForm() {
  const [formData, setFormData] = useState({ email: '', name: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      setError(null);
      await createUser(formData);
      setFormData({ email: '', name: '' });
      alert('Success!');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <input
        value={formData.email}
        onChange={(e) => setFormData({...formData, email: e.target.value})}
      />
      <input
        value={formData.name}
        onChange={(e) => setFormData({...formData, name: e.target.value})}
      />
      <button disabled={loading}>{loading ? 'Loading...' : 'Submit'}</button>
      {error && <p style={{color: 'red'}}>{error}</p>}
    </form>
  );
}
```

### Delete with Confirmation
```javascript
import { deleteUser } from '../services/api';

const handleDelete = async (userId) => {
  if (!window.confirm('Are you sure?')) return;
  try {
    await deleteUser(userId);
    // Remove from list
    setUsers(users.filter(u => u.id !== userId));
  } catch (err) {
    alert(`Error: ${err.message}`);
  }
};
```

---

## 🔗 Useful Links

| What | URL |
|------|-----|
| Frontend Dev Server | http://localhost:5173/ |
| Backend API Root | http://localhost:3000/api |
| Test Users Endpoint | http://localhost:3000/api/users |
| Test Vehicles Endpoint | http://localhost:3000/api/vehicles |
| Browser DevTools | F12 |
| Browser Console | F12 → Console Tab |
| Network Inspector | F12 → Network Tab |

---

## 📞 Quick Fixes

**Everything is broken!**
1. Stop both servers (Ctrl+C)
2. Clear browser cache (Ctrl+Shift+Delete)
3. Close browser
4. Start backend: `node server.js`
5. Start frontend: `npm run dev`
6. Clear browser cache again
7. Open browser to http://localhost:5173

**Axios not working**
```bash
npm install axios
```

**Stuck on loading forever**
- Check Network tab in DevTools (F12)
- See if request is being sent
- See if response is received
- Check backend console for errors

**CORS keeps failing**
- Restart backend (changes to server.js need restart)
- Verify CORS middleware is in server.js
- Check allowed origins include http://localhost:5173
- Clear browser cache

---

## 💡 Pro Tips

1. **Use curl to test backend first**
   ```bash
   curl http://localhost:3000/api/users
   ```
   If this works, backend is fine. Problem is likely in frontend.

2. **Check DevTools Network tab before asking for help**
   - Open F12
   - Go to Network tab
   - Make a request
   - See exact response and status code

3. **Log everything during debugging**
   ```javascript
   console.log("Before API call:", formData);
   const result = await createUser(formData);
   console.log("After API call:", result);
   ```

4. **Test with simple data first**
   ```javascript
   // Instead of complex form, try:
   await createUser({ email: "test@test.com", name: "Test" });
   ```

5. **Use Postman to test API** (instead of curl)
   - Visual UI for testing APIs
   - Save requests
   - Easy to debug

---

## ⚡ TL;DR (Too Long; Didn't Read)

```bash
# Start backend
cd vehiclecare360/backend && node server.js

# Start frontend (new terminal)
cd "Vehicle Maintenance App (3)" && npm install && npm run dev

# Test API (another terminal)
curl http://localhost:3000/api/users

# Find issue
# 1. Backend not running? → Start it
# 2. CORS error? → Check server.js
# 3. 404? → Check route path
# 4. Nothing happens? → Check F12 console
# 5. Still stuck? → Check DevTools Network tab
```

---

**Good luck! You've got this! 🎉**
