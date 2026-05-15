# Quick Start Guide - API Integration

## ⚡ 5-Minute Setup

### Step 1: Verify Backend has CORS ✓

Backend (`vehiclecare360/backend/server.js`) already has CORS configured:

```javascript
const cors = require("cors");

app.use(cors({
  origin: ["http://localhost:5173", "http://localhost:3000", "http://127.0.0.1:5173"],
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE", "PATCH"],
  allowedHeaders: ["Content-Type", "Authorization"]
}));
```

### Step 2: Install Dependencies

**Frontend:**
```bash
cd "Vehicle Maintenance App (3)"
npm install  # axios already added to package.json
```

**Backend:**
```bash
cd "vehiclecare360/backend"
npm install  # cors and other packages already in package.json
```

### Step 3: Start Both Servers

**Terminal 1 - Backend:**
```bash
cd vehiclecare360/backend
node server.js
# Expected output: Server running on port 3000
```

**Terminal 2 - Frontend:**
```bash
cd "Vehicle Maintenance App (3)"
npm run dev
# Expected output: Local: http://localhost:5173/
```

### Step 4: Test the Integration

Open browser and go to: `http://localhost:5173/`

---

## 📁 Files Created

### 1. API Service Layer
**File:** `src/app/services/api.js`

Contains CRUD functions for:
- Users
- Vehicles
- Services (Maintenance)

**Key Functions:**
```javascript
getUsers()           // GET /api/users
createUser(data)     // POST /api/users
updateUser(id, data) // PUT /api/users/{id}
deleteUser(id)       // DELETE /api/users/{id}

getVehicles()           // GET /api/vehicles
createVehicle(data)     // POST /api/vehicles
updateVehicle(id, data) // PUT /api/vehicles/{id}
deleteVehicle(id)       // DELETE /api/vehicles/{id}

getServices()           // GET /api/services
createService(data)     // POST /api/services
updateService(id, data) // PUT /api/services/{id}
deleteService(id)       // DELETE /api/services/{id}
```

### 2. Example Components

#### a) UsersList.tsx
Shows how to:
- Fetch data on component mount
- Handle loading state
- Display error messages
- Show data in a table
- Delete items with confirmation

**Usage:**
```javascript
import UsersList from './components/examples/UsersList';

export default function App() {
  return <UsersList />;
}
```

#### b) AddUserForm.tsx
Shows how to:
- Handle form inputs
- Submit form data via POST
- Validate input before sending
- Show success/error messages
- Clear form after submission

**Usage:**
```javascript
import AddUserForm from './components/examples/AddUserForm';

export default function App() {
  return <AddUserForm />;
}
```

#### c) VehicleManager.tsx
Complete CRUD example showing:
- Fetch and display list
- Create new item
- Update existing item
- Delete item
- Mode switching (view/create/edit)

**Usage:**
```javascript
import VehicleManager from './components/examples/VehicleManager';

export default function App() {
  return <VehicleManager />;
}
```

### 3. Documentation
- `API_INTEGRATION_GUIDE.md` - Comprehensive guide with patterns, best practices, and troubleshooting

---

## 🚀 Using the API in Your Components

### Pattern 1: Fetch Data (GET)

```javascript
import { useState, useEffect } from 'react';
import { getUsers } from '../services/api';

export default function MyComponent() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const data = await getUsers();
        setUsers(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchUsers();
  }, []);

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;
  
  return (
    <ul>
      {users.map(u => <li key={u.id}>{u.name}</li>)}
    </ul>
  );
}
```

### Pattern 2: Submit Form (POST)

```javascript
import { useState } from 'react';
import { createUser } from '../services/api';

export default function CreateUserForm() {
  const [formData, setFormData] = useState({ email: '', name: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      const newUser = await createUser(formData);
      alert('User created!');
      setFormData({ email: '', name: '', password: '' });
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
        placeholder="Email"
      />
      <input
        value={formData.name}
        onChange={(e) => setFormData({...formData, name: e.target.value})}
        placeholder="Name"
      />
      <input
        type="password"
        value={formData.password}
        onChange={(e) => setFormData({...formData, password: e.target.value})}
        placeholder="Password"
      />
      <button type="submit" disabled={loading}>
        {loading ? 'Creating...' : 'Create User'}
      </button>
      {error && <div className="error">{error}</div>}
    </form>
  );
}
```

### Pattern 3: Update Item (PUT)

```javascript
import { updateUser } from '../services/api';

const handleUpdate = async (userId, updatedData) => {
  try {
    const result = await updateUser(userId, updatedData);
    console.log('Updated:', result);
  } catch (err) {
    console.error('Failed:', err.message);
  }
};
```

### Pattern 4: Delete Item (DELETE)

```javascript
import { deleteUser } from '../services/api';

const handleDelete = async (userId) => {
  if (!window.confirm('Delete this user?')) return;
  try {
    await deleteUser(userId);
    console.log('Deleted');
    // Update UI (remove from list)
  } catch (err) {
    console.error('Failed:', err.message);
  }
};
```

---

## 🔍 Testing with curl

### Get all users
```bash
curl http://localhost:3000/api/users
```

### Get single user
```bash
curl http://localhost:3000/api/users/1
```

### Create user
```bash
curl -X POST http://localhost:3000/api/users \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","name":"John Doe","password":"123456"}'
```

### Update user
```bash
curl -X PUT http://localhost:3000/api/users/1 \
  -H "Content-Type: application/json" \
  -d '{"name":"Jane Doe"}'
```

### Delete user
```bash
curl -X DELETE http://localhost:3000/api/users/1
```

---

## ✅ Checklist

- [ ] Backend server running on http://localhost:3000
- [ ] Frontend server running on http://localhost:5173
- [ ] CORS configured in backend
- [ ] axios installed in frontend (`npm install`)
- [ ] `src/app/services/api.js` created
- [ ] Example components created
- [ ] Can fetch data from backend (test in component)
- [ ] Can create data (test with form)
- [ ] Can update data
- [ ] Can delete data

---

## 🐛 Common Issues & Fixes

### "Cannot GET http://localhost:3000/api/users"
→ Backend not running. Run: `node server.js`

### CORS error in browser console
→ CORS not enabled. Check `server.js` has cors middleware.

### Form submits but nothing happens
→ Check browser console (F12) for errors.
→ Check backend logs for error messages.

### Data doesn't appear in UI
→ Check if `setUsers()` is being called with the data.
→ Make sure `useEffect` dependency array is correct.
→ Verify API response format matches your expectation.

### 404 Not Found error
→ Check API endpoint URL in `api.js`
→ Verify backend route exists and is correctly named
→ Test endpoint with curl first

---

## 📚 Next Steps

1. **Study the example components** - Understand each pattern
2. **Use the patterns in your app** - Copy and adapt for your needs
3. **Test each CRUD operation** - Make sure all work
4. **Add authentication** - Store JWT token in localStorage
5. **Consider Context API** - If sharing data between many components
6. **Add error boundaries** - Catch and display component errors

---

## 📖 Full Documentation

See `API_INTEGRATION_GUIDE.md` for:
- Complete architecture explanation
- All API patterns and examples
- Error handling strategies
- State management patterns
- Best practices
- Troubleshooting guide
- Quick reference

---

## 💡 Key Points to Remember

1. **Always use the API service layer** - Don't make axios calls directly in components
2. **Always handle loading, error, and success states** - Users need feedback
3. **Use async/await with try/catch** - Never leave errors unhandled
4. **Validate data before sending** - Check form inputs in component
5. **Use proper HTTP methods** - GET for reading, POST for creating, PUT for updating, DELETE for removing
6. **Keep API calls centralized** - Makes maintenance and testing easier
7. **Test endpoints with curl first** - Before testing in React

---

**You're all set! Start building! 🎉**
