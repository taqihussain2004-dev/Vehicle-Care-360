# API Integration - One Page Visual Reference

## 🎯 The Big Picture

```
┌─────────────────────┐           ┌──────────────────────┐
│   REACT FRONTEND    │           │  NODE.JS BACKEND     │
│ localhost:5173      │   HTTP    │  localhost:3000      │
│                     │◄─────────►│                      │
│ • Components        │  REST API │ • Routes             │
│ • API Service       │           │ • Controllers        │
│ • State & Hooks     │           │ • Database           │
└─────────────────────┘           └──────────────────────┘
```

---

## 🚀 5-Minute Start

```bash
# Terminal 1 - Backend
cd vehiclecare360/backend && node server.js

# Terminal 2 - Frontend  
cd "Vehicle Maintenance App (3)" && npm install && npm run dev

# Terminal 3 - Test
curl http://localhost:3000/api/users

# Browser
http://localhost:5173/
```

---

## 📁 Files Created

```javascript
// 1. API Service (Centerpiece)
src/app/services/api.js
  ├─ axios instance with baseURL
  ├─ Request interceptor (auth token)
  ├─ Response interceptor (error handling)
  ├─ User functions: getUsers(), createUser(), etc.
  ├─ Vehicle functions: getVehicles(), etc.
  └─ Service functions: getServices(), etc.

// 2. Example Components
src/app/components/examples/
  ├─ UsersList.tsx (Fetch & Display)
  ├─ AddUserForm.tsx (Create)
  └─ VehicleManager.tsx (Full CRUD)

// 3. Backend Config
vehiclecare360/backend/server.js
  └─ CORS enabled ✓
```

---

## 🔄 API Patterns at a Glance

### Pattern 1: Fetch Data (GET)
```javascript
// In component
const [data, setData] = useState([]);
const [loading, setLoading] = useState(true);

useEffect(() => {
  const fetch = async () => {
    try {
      const result = await getUsers(); // API call
      setData(result);
    } catch(err) {
      console.error(err);
    }
  };
  fetch();
}, []);

return loading ? <Spinner/> : <List data={data}/>;
```

### Pattern 2: Submit Form (POST)
```javascript
// In component
const [formData, setFormData] = useState({});

const handleSubmit = async (e) => {
  e.preventDefault();
  try {
    await createUser(formData); // API call
    alert('Created!');
  } catch(err) {
    setError(err.message);
  }
};

return <form onSubmit={handleSubmit}>...</form>;
```

### Pattern 3: Update Item (PUT)
```javascript
const handleUpdate = async (id, data) => {
  try {
    await updateUser(id, data); // API call
  } catch(err) {
    alert('Error: ' + err.message);
  }
};
```

### Pattern 4: Delete Item (DELETE)
```javascript
const handleDelete = async (id) => {
  if(!confirm('Sure?')) return;
  try {
    await deleteUser(id); // API call
    setUsers(users.filter(u => u.id !== id));
  } catch(err) {
    alert('Failed: ' + err.message);
  }
};
```

---

## 🔌 HTTP Methods

```
GET    /api/users           → Fetch all
GET    /api/users/1         → Fetch one
POST   /api/users           → Create (body: {email, name})
PUT    /api/users/1         → Update (body: {field: value})
DELETE /api/users/1         → Delete
```

---

## 💻 API Service Quick Reference

```javascript
import {
  getUsers, getUserById, createUser, updateUser, deleteUser,
  getVehicles, getVehicleById, createVehicle, updateVehicle, deleteVehicle,
  getServices, getServiceById, createService, updateService, deleteService
} from '../services/api';

// Each function:
// ✓ Returns Promise
// ✓ Uses async/await internally
// ✓ Throws Error on failure
// ✓ Has console.error logging

// Usage:
try {
  const users = await getUsers();
  const newUser = await createUser({email, name, password});
  const updated = await updateUser(1, {name: 'New Name'});
  await deleteUser(1);
} catch(err) {
  console.error(err.message);
}
```

---

## 🛠️ State Management Template

```javascript
import { useState, useEffect } from 'react';
import { API_FUNCTION } from '../services/api';

export default function Component() {
  // Data state
  const [data, setData] = useState([]);
  
  // UI states
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch on mount
  useEffect(() => {
    const fetch = async () => {
      try {
        setLoading(true);
        setError(null);
        const result = await API_FUNCTION();
        setData(result);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  // Conditional rendering
  if (loading) return <LoadingSpinner/>;
  if (error) return <ErrorMessage msg={error}/>;
  if (!data.length) return <EmptyState/>;
  
  return <SuccessView data={data}/>;
}
```

---

## 🐛 Troubleshooting Map

| Symptom | Check |
|---------|-------|
| "Cannot GET /api/..." | Backend running? |
| CORS error | CORS enabled in server.js? |
| Form hangs | F12 console for errors |
| Data not showing | setState called? |
| 404 error | Endpoint URL correct? |
| API works, UI doesn't | Check setData() call |
| axios not found | npm install axios |

---

## ✅ Checklist

- [ ] Both servers running
- [ ] No CORS errors
- [ ] Can curl http://localhost:3000/api/users
- [ ] API service file exists
- [ ] Example components exist
- [ ] Can fetch data
- [ ] Can create item
- [ ] Can update item
- [ ] Can delete item

---

## 🎓 Learning Order

```
1. Read QUICK_START.md (5 min)
   ↓
2. Start both servers (2 min)
   ↓
3. Test API with curl (2 min)
   ↓
4. Study UsersList.tsx (5 min)
   ↓
5. Study AddUserForm.tsx (5 min)
   ↓
6. Study VehicleManager.tsx (5 min)
   ↓
7. Build your own component (30+ min)
   ↓
8. Reference guides as needed
```

---

## 📞 Emergency Quick Fixes

**Everything broken?**
```bash
# Kill both servers (Ctrl+C)
# Clear browser cache (Ctrl+Shift+Delete)
# Restart backend: node server.js
# Restart frontend: npm run dev
```

**CORS keeps failing?**
→ Restart backend (changes need restart)

**Axios not found?**
```bash
npm install axios
```

**Form hangs?**
→ Open F12, Console tab, look for errors

**API returns 404?**
→ Test with curl first: `curl http://localhost:3000/api/users`

---

## 📚 Documentation Files

| File | Read When | Time |
|------|-----------|------|
| QUICK_START.md | Getting started | 5 min |
| IMPLEMENTATION_SUMMARY.md | Understanding architecture | 10 min |
| API_INTEGRATION_GUIDE.md | Deep dive/reference | 20-30 min |
| COMMAND_REFERENCE.md | Debugging/commands | As needed |
| This file | Quick reference | 2 min |

---

## 🎯 Common Tasks

```javascript
// Display list
→ Study UsersList.tsx
→ Use getUsers()

// Create form
→ Study AddUserForm.tsx
→ Use createUser()

// Full management page
→ Study VehicleManager.tsx
→ Use all CRUD functions

// Handle errors
→ Use try/catch
→ Show error in UI

// Show loading
→ Set loading state true
→ Show spinner/message
```

---

## 💡 Code Template - Copy & Paste

```javascript
import { useState, useEffect } from 'react';
import { getUsers } from '../services/api';

export default function MyComponent() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchItems();
  }, []);

  const fetchItems = async () => {
    try {
      setLoading(true);
      const data = await getUsers();
      setItems(data);
    } catch(e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  if(loading) return <p>Loading...</p>;
  if(error) return <p>Error: {error}</p>;
  
  return (
    <div>
      {items.map(item => <div key={item.id}>{item.name}</div>)}
    </div>
  );
}
```

---

## 🔗 Important URLs

```
Frontend:  http://localhost:5173/
Backend:   http://localhost:3000/api
DevTools:  F12
```

---

## 🎉 You're All Set!

```
✓ Backend CORS enabled
✓ API service created
✓ 3 example components provided
✓ Complete documentation included
✓ Ready to build!

Start with: Read QUICK_START.md
```

---

**Print this page as reference card! 🖨️**
