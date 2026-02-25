# Frontend Security Audit - Hardcoded API Endpoints and Credentials

**Date:** 2026-02-25  
**Auditor:** Automated Security Scan  
**Scope:** pms-web/src directory

## Executive Summary

The scan identified **1 hardcoded API endpoint** with fallback values in the frontend codebase. No hardcoded credentials (API keys, tokens, passwords) were found in the source code.

## Findings

### 1. Hardcoded API Endpoint with Fallback (Medium Risk)

**Location:** `pms-web/src/settings.js`

**Code:**
```javascript
export const baseUrl = process.env.VUE_APP_BASEURL || 'http://localhost:3001/webapi'
export const appUrl = process.env.VUE_APP_PREFIX || ''
export const automaticLoginOnSignupEncryptionKey = process.env.VUE_APP_LOGIN_ENCRYPTION_KEY || ''
```

**Issue:**
- The `baseUrl` has a hardcoded fallback to `http://localhost:3001/webapi`
- The `automaticLoginOnSignupEncryptionKey` has an empty string fallback (potential security issue)
- While environment variables are used, the fallback values could be problematic in production

**Risk Level:** Medium

**Impact:**
- If `VUE_APP_BASEURL` is not set during build, the application will default to localhost
- This could cause production builds to fail or connect to wrong endpoints
- Empty encryption key fallback could lead to weak or no encryption

**Recommendation:**
1. Remove fallback values for production builds
2. Implement build-time validation to ensure required environment variables are set
3. Fail the build if critical environment variables are missing

**Remediation:**
```javascript
// Option 1: Fail if not set
export const baseUrl = process.env.VUE_APP_BASEURL
if (!baseUrl) {
  throw new Error('VUE_APP_BASEURL environment variable is required')
}

// Option 2: Use fallback only in development
export const baseUrl = process.env.VUE_APP_BASEURL || 
  (process.env.NODE_ENV === 'development' ? 'http://localhost:3001/webapi' : null)
if (!baseUrl) {
  throw new Error('VUE_APP_BASEURL must be set for production builds')
}

// For encryption key - never allow empty
export const automaticLoginOnSignupEncryptionKey = process.env.VUE_APP_LOGIN_ENCRYPTION_KEY
if (!automaticLoginOnSignupEncryptionKey) {
  throw new Error('VUE_APP_LOGIN_ENCRYPTION_KEY environment variable is required')
}
```

### 2. HTTP Protocol in Fallback URL (Low Risk)

**Location:** `pms-web/src/settings.js`

**Issue:**
- The fallback URL uses `http://` instead of `https://`
- This is acceptable for local development but should never be used in production

**Risk Level:** Low (development only)

**Recommendation:**
- Ensure production builds always use HTTPS
- Add validation to reject HTTP URLs in production builds

### 3. Credentials Usage in Fetch Requests (Informational)

**Locations:**
- `pms-web/src/rest/crud.js`
- `pms-web/src/rest/index.js`
- `pms-web/src/utils/rest.js`

**Code Pattern:**
```javascript
fetch(url, {
  method: 'POST',
  credentials: 'include',
  body: JSON.stringify(body)
})
```

**Issue:**
- The `credentials: 'include'` option is used throughout the codebase
- This is actually CORRECT for cookie-based authentication
- This is NOT a security issue - it's the proper way to handle session cookies

**Risk Level:** None (This is correct implementation)

**Note:**
- This setting allows cookies to be sent with cross-origin requests
- Requires proper CORS configuration on the backend
- Should be paired with CSRF protection (which needs to be verified separately)

## Positive Findings

### 1. No Hardcoded Credentials ✓

**Verified:**
- No API keys found in source code
- No authentication tokens found in source code
- No passwords found in source code
- No secret keys found in source code (except the encryption key with empty fallback)

### 2. No Client-Side Token Storage ✓

**Verified:**
- No usage of `localStorage` for token storage
- No usage of `sessionStorage` for token storage
- Authentication appears to use httpOnly cookies (server-managed)
- This is a SECURITY BEST PRACTICE

### 3. Environment Variable Usage ✓

**Verified:**
- API endpoints loaded from environment variables
- Configuration externalized properly
- Only fallback values are hardcoded (for development convenience)

### 4. No .env Files Committed ✓

**Verified:**
- No `.env` files found in the repository
- No `.env.local`, `.env.production`, or similar files committed
- This is correct - environment files should be in .gitignore

## Recommendations

### Immediate Actions

1. **Update settings.js to fail on missing environment variables:**
   ```javascript
   // pms-web/src/settings.js
   const getRequiredEnv = (key, fallbackForDev = null) => {
     const value = process.env[key]
     if (!value) {
       if (process.env.NODE_ENV === 'development' && fallbackForDev !== null) {
         console.warn(`${key} not set, using development fallback`)
         return fallbackForDev
       }
       throw new Error(`${key} environment variable is required`)
     }
     return value
   }

   export const baseUrl = getRequiredEnv('VUE_APP_BASEURL', 'http://localhost:3001/webapi')
   export const appUrl = getRequiredEnv('VUE_APP_PREFIX', '')
   export const automaticLoginOnSignupEncryptionKey = getRequiredEnv('VUE_APP_LOGIN_ENCRYPTION_KEY')
   ```

2. **Create .env.example file:**
   ```bash
   # pms-web/.env.example
   VUE_APP_BASEURL=https://api.example.com/webapi
   VUE_APP_PREFIX=/app
   VUE_APP_LOGIN_ENCRYPTION_KEY=your-encryption-key-here
   ```

3. **Add build-time validation:**
   ```javascript
   // pms-web/vue.config.js or build script
   const requiredEnvVars = [
     'VUE_APP_BASEURL',
     'VUE_APP_LOGIN_ENCRYPTION_KEY'
   ]

   if (process.env.NODE_ENV === 'production') {
     const missing = requiredEnvVars.filter(key => !process.env[key])
     if (missing.length > 0) {
       throw new Error(`Missing required environment variables: ${missing.join(', ')}`)
     }
   }
   ```

### Short-term Actions

1. **Add HTTPS validation for production:**
   ```javascript
   if (process.env.NODE_ENV === 'production' && !baseUrl.startsWith('https://')) {
     throw new Error('Production builds must use HTTPS')
   }
   ```

2. **Document all required environment variables:**
   - Create comprehensive documentation in README.md
   - Include descriptions and example values
   - Document which variables are required vs optional

3. **Add environment variable validation tests:**
   - Unit tests to verify environment variable handling
   - Integration tests for different environment configurations

### Long-term Actions

1. **Implement centralized configuration management:**
   - Consider using a configuration service
   - Implement runtime configuration loading (for containerized deployments)
   - Add configuration validation at application startup

2. **Add security headers validation:**
   - Verify CORS configuration matches frontend origin
   - Ensure CSP headers allow only necessary origins
   - Validate that cookies are set with secure flags

## Risk Summary

| Risk Level | Count | Description |
|------------|-------|-------------|
| Critical   | 0     | No critical issues found |
| High       | 0     | No high-risk issues found |
| Medium     | 1     | Hardcoded fallback values in settings.js |
| Low        | 1     | HTTP protocol in development fallback |
| Info       | 1     | Credentials usage (correct implementation) |

## Compliance Status

✓ **PASSED:** No hardcoded credentials found  
✓ **PASSED:** No client-side token storage  
✓ **PASSED:** Environment variables used for configuration  
⚠️ **WARNING:** Fallback values could cause production issues  
✓ **PASSED:** No .env files committed to repository  

## Conclusion

The frontend codebase demonstrates good security practices overall:
- No hardcoded credentials or API keys
- Proper use of httpOnly cookies for authentication
- Environment variables used for configuration
- No sensitive data in client-side storage

The main concern is the fallback values in `settings.js` which could lead to misconfiguration in production builds. This should be addressed by implementing build-time validation and removing fallbacks for production environments.

## Next Steps

1. Implement the recommended changes to `settings.js`
2. Create `.env.example` file with all required variables
3. Add build-time validation for required environment variables
4. Document environment variable requirements in README.md
5. Add tests for environment variable handling
