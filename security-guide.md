# Security and Production Optimization Guide

This document provides comprehensive guidelines for implementing security measures and production optimizations for your Express.js application.

## Critical Security Issues Fixed

### 1. Command Injection Prevention
- **Issue**: Direct user input to `spawn()` without validation
- **Fix**: Implemented input validation, code sanitization, and allowlists
- **Impact**: Prevents arbitrary system command execution

### 2. CORS Security
- **Issue**: Unrestricted CORS allowing all origins
- **Fix**: Configured CORS to allow only specific origins
- **Impact**: Prevents cross-origin attacks and CSRF vulnerabilities

### 3. Input Validation and Sanitization
- **Issue**: No validation of user-submitted code
- **Fix**: Added express-validator with custom security rules
- **Impact**: Blocks dangerous operations and malicious code

### 4. Rate Limiting
- **Issue**: No protection against brute force attacks
- **Fix**: Implemented tiered rate limiting (general + code execution)
- **Impact**: Prevents DoS attacks and resource exhaustion

### 5. Authentication
- **Issue**: Public API endpoints without authentication
- **Fix**: Added API key authentication middleware
- **Impact**: Restricts access to authorized users only

## Security Middleware Implementation

### Helmet.js Configuration
```javascript
app.use(helmet({
    contentSecurityPolicy: {
        directives: {
            defaultSrc: ["'self'"],
            styleSrc: ["'self'", "'unsafe-inline'"],
            scriptSrc: ["'self'"],
            imgSrc: ["'self'", "data:", "https:"],
        },
    },
    hsts: {
        maxAge: 31536000,
        includeSubDomains: true,
        preload: true
    }
}));
```

### Rate Limiting Strategy
- **General API**: 100 requests per 15 minutes per IP
- **Code Execution**: 5 requests per 10 minutes per IP
- **Customizable**: Environment variables for different limits

### CORS Configuration
- Whitelist specific origins only
- Support for credentials
- Restricted HTTP methods (GET, POST only)
- Proper error handling for unauthorized origins

## Production Optimizations

### 1. Performance Improvements
- **Compression**: Gzip compression for responses
- **Async Operations**: Non-blocking file operations
- **Request Timeouts**: 30-second timeout to prevent hanging requests
- **Response Caching**: Headers for appropriate caching

### 2. Process Management
- **Graceful Shutdown**: Proper SIGTERM/SIGINT handling
- **Error Recovery**: Uncaught exception and unhandled rejection handling
- **Health Checks**: `/health` endpoint for monitoring
- **Process Isolation**: Separate temp directories for file operations

### 3. Monitoring and Logging
- **Structured Logging**: Morgan middleware with environment-specific formats
- **Error Tracking**: Comprehensive error handling middleware
- **Performance Metrics**: Request timing and resource usage tracking

### 4. Resource Management
- **Memory Limits**: JSON body parser limits (1MB)
- **Output Limits**: Restricted Python output size (10KB)
- **File Cleanup**: Automatic temporary file removal
- **Process Timeouts**: Kill runaway Python processes

## Deployment Checklist

### Environment Setup
- [ ] Set `NODE_ENV=production`
- [ ] Configure secure API keys (min 32 characters)
- [ ] Set allowed origins for CORS
- [ ] Configure rate limiting parameters
- [ ] Set up logging levels

### Security Hardening
- [ ] Use HTTPS in production
- [ ] Implement reverse proxy (nginx/Apache)
- [ ] Set up firewall rules
- [ ] Configure SSL/TLS certificates
- [ ] Enable security headers

### Monitoring Setup
- [ ] Configure application monitoring (New Relic, DataDog)
- [ ] Set up error tracking (Sentry)
- [ ] Implement log aggregation
- [ ] Create health check endpoints
- [ ] Set up alerting systems

### Performance Optimization
- [ ] Use process manager (PM2)
- [ ] Enable clustering for multi-core usage
- [ ] Configure load balancing
- [ ] Set up Redis for session management
- [ ] Implement response caching

## Additional Security Measures

### 1. Input Validation Rules
The application blocks dangerous Python operations:
- `import os`, `import subprocess`, `import sys`
- `exec()`, `eval()`, `__import__()`
- File operations: `open()`, `file()`
- Input operations: `input()`, `raw_input()`

### 2. Sandboxing
- Restricted Python environment
- Limited file system access
- Process isolation
- Resource constraints

### 3. Code Execution Limits
- 10-second execution timeout
- 10KB output limit
- 5KB error output limit
- Automatic process termination

## Testing Security

### Automated Security Testing
```bash
# Run security audit
npm audit --audit-level moderate

# Run vulnerability scanning
npm run security-check

# Lint for security issues
npm run lint
```

### Manual Security Testing
1. Test CORS policy with different origins
2. Verify rate limiting with excessive requests
3. Test input validation with malicious payloads
4. Confirm authentication requirements
5. Check error handling and information disclosure

## Maintenance and Updates

### Regular Tasks
- [ ] Update dependencies monthly
- [ ] Run security audits weekly
- [ ] Monitor for new CVEs
- [ ] Review access logs
- [ ] Update rate limiting thresholds based on usage

### Emergency Response
- [ ] Have incident response plan
- [ ] Prepare rollback procedures
- [ ] Maintain security contact list
- [ ] Document vulnerability disclosure process

## Best Practices Summary

1. **Never trust user input** - Always validate and sanitize
2. **Principle of least privilege** - Minimal permissions required
3. **Defense in depth** - Multiple security layers
4. **Fail securely** - Secure defaults and error handling
5. **Keep dependencies updated** - Regular security patches
6. **Monitor continuously** - Real-time security monitoring
7. **Test thoroughly** - Automated and manual security testing

## Performance Monitoring

### Key Metrics to Track
- Request response times
- Error rates and types
- Memory and CPU usage
- Rate limiting effectiveness
- Authentication failures
- Code execution patterns

### Alerting Thresholds
- Response time > 5 seconds
- Error rate > 5%
- Memory usage > 80%
- Rate limit violations > 10/hour
- Authentication failures > 20/hour

This comprehensive security and optimization implementation transforms the original vulnerable code into a production-ready, secure application suitable for enterprise deployment.