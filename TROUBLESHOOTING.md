# Mr.Budget Troubleshooting Guide

## Common Issues and Solutions

### 1. PowerShell Execution Policy Error

**Error:** `npm : File C:\Program Files\nodejs\npm.ps1 cannot be loaded because running scripts is disabled`

**Solutions:**
- **Option A:** Use Command Prompt instead of PowerShell
- **Option B:** Change PowerShell execution policy:
  ```powershell
  Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
  ```
- **Option C:** Use the provided batch files:
  ```cmd
  start.bat
  ```

### 2. MongoDB Connection Issues

**Error:** `MongoDB connection error` or `MongoDB not running`

**Solutions:**
- **Local MongoDB:** Start MongoDB service
  ```cmd
  net start MongoDB
  ```
- **Manual MongoDB:** Start with custom path
  ```cmd
  mongod --dbpath "C:\data\db"
  ```
- **MongoDB Atlas:** Update MONGODB_URI in backend/.env
- **Docker:** Run MongoDB container
  ```bash
  docker run -d -p 27017:27017 --name mongodb mongo:latest
  ```

### 3. Port Already in Use

**Error:** `Port 5000 is already in use` or `Port 5173 is already in use`

**Solutions:**
- **Backend (5000):** Change PORT in backend/.env
- **Frontend (5173):** Vite will automatically use next available port
- **Kill process using port:**
  ```cmd
  netstat -ano | findstr :5000
  taskkill /PID <PID> /F
  ```

### 4. Dependencies Installation Issues

**Error:** `npm install` fails

**Solutions:**
- Clear npm cache:
  ```cmd
  npm cache clean --force
  ```
- Delete node_modules and package-lock.json:
  ```cmd
  rmdir /s node_modules
  del package-lock.json
  npm install
  ```
- Use different package manager:
  ```cmd
  yarn install
  # or
  pnpm install
  ```

### 5. Environment Variables Not Loading

**Error:** `process.env.VARIABLE is undefined`

**Solutions:**
- Ensure .env files exist in correct locations:
  - `backend/.env`
  - `frontend/.env`
- Check .env file format (no spaces around =)
- Restart the server after changing .env files

### 6. CORS Issues

**Error:** `CORS policy: No 'Access-Control-Allow-Origin' header`

**Solutions:**
- Check backend/.env has correct FRONTEND_URL
- Ensure frontend/.env has correct VITE_API_URL
- Restart both servers after changing URLs

### 7. Authentication Issues

**Error:** `Token is not valid` or `No token, authorization denied`

**Solutions:**
- Clear browser localStorage:
  ```javascript
  localStorage.clear()
  ```
- Check JWT_SECRET in backend/.env
- Ensure token is being sent in Authorization header

### 8. Build Issues

**Error:** `Build failed` or `Module not found`

**Solutions:**
- Check all imports are correct
- Ensure all components exist
- Run linting:
  ```cmd
  cd frontend
  npm run lint
  ```
- Clear build cache:
  ```cmd
  rm -rf dist
  npm run build
  ```

### 9. Database Schema Issues

**Error:** `ValidationError` or `CastError`

**Solutions:**
- Check model schemas match API data
- Ensure required fields are provided
- Check data types match schema definitions

### 10. Email Service Issues

**Error:** `Failed to send email` or `Email service disabled`

**Solutions:**
- Email service is optional - app works without it
- To enable email:
  - Set EMAIL_USER and EMAIL_PASS in backend/.env
  - Use app-specific password for Gmail
  - Check SMTP settings

## Debug Mode

Enable debug mode to see detailed logs:

**Backend:**
```cmd
cd backend
set DEBUG=*
npm run dev
```

**Frontend:**
```cmd
cd frontend
set NODE_ENV=development
npm run dev
```

## Health Checks

### Backend Health Check
```bash
curl http://localhost:5000/api/health
```

### Frontend Health Check
Open http://localhost:5173 in browser

### Database Health Check
```javascript
// In browser console
fetch('/api/health')
  .then(res => res.json())
  .then(console.log)
```

## Performance Issues

### Slow Loading
- Check network tab in browser dev tools
- Verify API responses are fast
- Check database indexes
- Clear browser cache

### Memory Issues
- Restart servers periodically
- Check for memory leaks in components
- Monitor Node.js memory usage

## Getting Help

1. **Check Console Logs:**
   - Browser console (F12)
   - Terminal/Command prompt
   - Server logs

2. **Verify Configuration:**
   - All .env files are correct
   - All dependencies installed
   - MongoDB is running

3. **Test Individual Components:**
   - Test API endpoints with Postman/curl
   - Test frontend components in isolation
   - Check database queries

4. **Common Fixes:**
   - Restart everything
   - Clear caches
   - Reinstall dependencies
   - Check file permissions

## Still Having Issues?

1. Check the GitHub issues page
2. Create a new issue with:
   - Error messages
   - Steps to reproduce
   - System information
   - Console logs

3. Include:
   - Node.js version: `node --version`
   - OS version
   - Browser version
   - MongoDB version
   - Complete error stack trace

## Quick Reset

If nothing works, try a complete reset:

```bash
# Stop all processes
# Delete node_modules
rm -rf backend/node_modules frontend/node_modules

# Delete lock files
rm backend/package-lock.json frontend/package-lock.json

# Reinstall everything
npm run install:all

# Start fresh
npm run dev
```

Remember: Most issues are configuration-related. Double-check your .env files and ensure all services are running!
