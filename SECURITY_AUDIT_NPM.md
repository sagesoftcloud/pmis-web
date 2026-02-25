# Frontend Security Audit - NPM Dependencies

**Date:** 2026-02-25  
**Auditor:** Automated Security Scan  
**Scope:** pms-web/package.json dependencies

## Executive Summary

The npm audit identified **52 vulnerabilities** in the frontend dependencies:
- **Critical:** 6
- **High:** 21
- **Moderate:** 18
- **Low:** 7

## Critical Vulnerabilities

### 1. pbkdf2 (3.0.3 - 3.1.2)
- **CVE:** GHSA-h7cp-r72f-jxh6, GHSA-v62p-rq8g-8h59
- **Issue:** Returns predictable uninitialized/zero-filled memory; silently disregards Uint8Array input
- **Impact:** Cryptographic weakness leading to predictable keys
- **Fix Available:** Yes (update to latest)
- **Recommendation:** Update immediately

### 2. sha.js (<=2.4.11)
- **CVE:** GHSA-95m3-7q98-8xr5
- **Issue:** Missing type checks leading to hash rewind and passing on crafted data
- **CVSS:** 9.1 (Critical)
- **Impact:** Hash manipulation, integrity bypass
- **Fix Available:** Yes (update to latest)
- **Recommendation:** Update immediately

## High Severity Vulnerabilities

### 1. axios (0.18.1)
- **CVE:** GHSA-42xw-2xvc-qx8m, GHSA-wf5p-g6vw-rhxx, GHSA-cph5-m8f7-6c5x
- **Issues:** 
  - SSRF via unexpected URL parsing
  - Inefficient Regular Expression Complexity
  - Server-Side Request Forgery
- **CVSS:** 7.5-8.8
- **Fix Available:** Yes (update to 1.7.8+)
- **Recommendation:** Update to axios@1.7.8 or later

### 2. body-parser (1.19.0)
- **CVE:** GHSA-qwcr-r2fm-qrc7
- **Issue:** Denial of Service via malformed Transfer-Encoding header
- **CVSS:** 7.5
- **Fix Available:** Yes (update to 1.20.3+)
- **Recommendation:** Update via express update

### 3. cookie (0.4.0)
- **CVE:** GHSA-pxg6-pf52-xh8x
- **Issue:** Cross-site Scripting via cookie name
- **CVSS:** 6.1
- **Fix Available:** Yes (update to 0.7.0+)
- **Recommendation:** Update via express update

### 4. express (4.17.1)
- **CVE:** GHSA-qw6h-vgh9-j6wx, GHSA-rv95-896h-c2vc
- **Issues:**
  - Open redirect vulnerability
  - Routing denial of service
- **CVSS:** 6.1-7.5
- **Fix Available:** Yes (update to 4.21.2+)
- **Recommendation:** Update to express@4.21.2 or later

### 5. jspdf (<=4.1.0)
- **CVE:** GHSA-67pg-wm7f-q7fj
- **Issue:** Uncontrolled Resource Consumption
- **Fix Available:** Yes (major version update to 4.2.0)
- **Recommendation:** Update to jspdf@4.2.0 (breaking changes possible)

### 6. minimatch (multiple versions)
- **CVE:** GHSA-3ppc-4f35-3m26
- **Issue:** ReDoS via repeated wildcards
- **Fix Available:** Yes
- **Recommendation:** Update all instances

### 7. node-forge (<=1.3.1)
- **CVE:** GHSA-554w-wpv2-vw27, GHSA-5gfm-wpxj-wjgq, GHSA-65ch-62r8-g69g
- **Issues:**
  - ASN.1 Unbounded Recursion
  - Interpretation Conflict vulnerability
  - ASN.1 OID Integer Truncation
- **CVSS:** 8.6
- **Fix Available:** Yes (update to 1.3.2+)
- **Recommendation:** Update immediately

### 8. path-to-regexp (<=0.1.11)
- **CVE:** GHSA-9wv6-86v2-598j, GHSA-rhx6-c78j-4q9w
- **Issue:** Backtracking regular expressions, ReDoS
- **CVSS:** 7.5
- **Fix Available:** Yes (via express update)
- **Recommendation:** Update via express

### 9. qs (<=6.14.1)
- **CVE:** GHSA-6rw7-vpxm-498p, GHSA-w7fw-mjwx-w883
- **Issue:** arrayLimit bypass leading to DoS via memory exhaustion
- **CVSS:** 7.5
- **Fix Available:** Yes (via express update)
- **Recommendation:** Update via express

### 10. rollup (<2.79.2)
- **CVE:** GHSA-gcx4-mw62-g8wm
- **Issue:** DOM Clobbering Gadget leading to XSS
- **CVSS:** 6.4
- **Fix Available:** Yes
- **Recommendation:** Update to rollup@2.79.2+

### 11. vuetify (2.0.0 - 3.0.0-beta.15)
- **CVE:** GHSA-3jp5-5f8r-q2wg, GHSA-9w3x-85mw-4fwm
- **Issues:**
  - Prototype Pollution vulnerability
  - XSS vulnerability in VDatePicker component
- **CVSS:** 8.6
- **Fix Available:** Yes (major version update to 4.0.0)
- **Recommendation:** Evaluate upgrade to Vuetify 4.0.0 (breaking changes)

### 12. webpack-dev-middleware (<=5.3.3)
- **CVE:** GHSA-wr3j-pwj9-hqq6
- **Issue:** Path traversal vulnerability
- **CVSS:** 7.4
- **Fix Available:** Yes
- **Recommendation:** Update immediately

### 13. ws (7.0.0 - 8.17.0)
- **CVE:** GHSA-3h5v-q93c-6h6q
- **Issue:** DoS when handling requests with many HTTP headers
- **CVSS:** 7.5
- **Fix Available:** Yes
- **Recommendation:** Update to ws@8.17.1+

## Moderate Severity Vulnerabilities

### 1. @vue/component-compiler-utils (via postcss)
- **CVE:** GHSA-7fh5-64p2-3v2j
- **Issue:** PostCSS line return parsing error
- **CVSS:** 5.3
- **Fix Available:** No (locked by @vue/cli-service)
- **Recommendation:** Monitor for updates to @vue/cli-service

### 2. lodash (4.0.0 - 4.17.21)
- **CVE:** GHSA-xxjr-mmjv-4gpg
- **Issue:** Prototype Pollution in _.unset and _.omit
- **CVSS:** 6.5
- **Fix Available:** Yes
- **Recommendation:** Update to lodash@4.17.22+

### 3. micromatch (<4.0.8)
- **CVE:** GHSA-952p-6rrq-rcjv
- **Issue:** Regular Expression Denial of Service (ReDoS)
- **CVSS:** 5.3
- **Fix Available:** Yes
- **Recommendation:** Update to micromatch@4.0.8+

### 4. nanoid (<3.3.8)
- **CVE:** GHSA-mwcw-c2x4-8c55
- **Issue:** Predictable results when given non-integer values
- **CVSS:** 4.3
- **Fix Available:** Yes
- **Recommendation:** Update to nanoid@3.3.8+

### 5. vue-template-compiler (>=2.0.0)
- **CVE:** GHSA-g3ch-rx76-35fx
- **Issue:** Client-side XSS vulnerability
- **CVSS:** 4.2
- **Fix Available:** Yes (major version downgrade to 0.1.0 - not recommended)
- **Recommendation:** Upgrade to Vue 3 ecosystem when feasible

### 6. webpack (5.0.0-alpha.0 - 5.104.0)
- **CVE:** GHSA-4vvj-4cpr-p986, GHSA-8fgc-7cc6-rx7x, GHSA-38r7-794h-5758
- **Issues:**
  - DOM Clobbering Gadget leading to XSS
  - buildHttp allowedUris bypass leading to SSRF
- **CVSS:** 6.4
- **Fix Available:** Yes
- **Recommendation:** Update to webpack@5.104.1+

### 7. webpack-dev-server (<=5.2.0)
- **CVE:** GHSA-9jgg-88mc-972h, GHSA-4v9v-hfq4-rm2v
- **Issue:** Source code may be stolen when accessing malicious websites
- **CVSS:** 6.5
- **Fix Available:** No (locked by @vue/cli-service)
- **Recommendation:** Monitor for updates to @vue/cli-service

## Low Severity Vulnerabilities

### 1. compression (via on-headers)
- **CVE:** GHSA-76c9-3jph-rj3q
- **Issue:** HTTP response header manipulation
- **CVSS:** 3.4
- **Fix Available:** Yes
- **Recommendation:** Update when convenient

### 2. send (<0.19.0)
- **CVE:** GHSA-m6fv-jmcg-4jfg
- **Issue:** Template injection leading to XSS
- **CVSS:** 5.0
- **Fix Available:** Yes (via express update)
- **Recommendation:** Update via express

### 3. serve-static (<=1.16.0)
- **CVE:** GHSA-cm22-4g7w-348p
- **Issue:** Template injection leading to XSS
- **CVSS:** 5.0
- **Fix Available:** Yes
- **Recommendation:** Update to serve-static@1.16.1+

### 4. vue (2.0.0-alpha.1 - 2.7.16)
- **CVE:** GHSA-5j4c-8p2g-v4jx
- **Issue:** ReDoS in parseHTML function
- **CVSS:** 3.7
- **Fix Available:** Yes (major version update to Vue 3)
- **Recommendation:** Plan migration to Vue 3

## Remediation Plan

### Immediate Actions (Critical & High)

1. **Update Core Dependencies:**
   ```bash
   npm update axios express body-parser
   npm update pbkdf2 sha.js node-forge
   npm update ws webpack webpack-dev-middleware
   ```

2. **Update Build Tools:**
   ```bash
   npm update rollup minimatch
   ```

3. **Test Application:**
   - Run full test suite after updates
   - Perform manual testing of critical flows
   - Check for breaking changes in updated packages

### Short-term Actions (Moderate)

1. **Update Utility Libraries:**
   ```bash
   npm update lodash micromatch nanoid
   ```

2. **Update Webpack:**
   ```bash
   npm update webpack
   ```

3. **Monitor Locked Dependencies:**
   - @vue/component-compiler-utils (locked by @vue/cli-service)
   - webpack-dev-server (locked by @vue/cli-service)
   - Consider updating @vue/cli-service if compatible versions available

### Long-term Actions

1. **Plan Vue 3 Migration:**
   - Current Vue 2.x has known vulnerabilities
   - Vue 3 provides better security and performance
   - Vuetify 4.0 requires significant refactoring

2. **Evaluate Major Version Updates:**
   - jspdf: 4.1.0 → 4.2.0 (breaking changes possible)
   - vuetify: 2.x → 4.0.0 (major breaking changes)
   - vue: 2.x → 3.x (major breaking changes)

3. **Implement Dependency Monitoring:**
   - Enable Dependabot on GitHub
   - Set up automated security scanning in CI/CD
   - Regular monthly dependency audits

## Dependencies That Cannot Be Fixed

The following vulnerabilities cannot be fixed without major version upgrades:

1. **@vue/component-compiler-utils** (postcss vulnerability)
   - Locked by @vue/cli-service version
   - Requires @vue/cli-service update or Vue 3 migration

2. **webpack-dev-server** (source code theft vulnerability)
   - Locked by @vue/cli-service version
   - Only affects development environment
   - Mitigation: Ensure developers don't access untrusted websites while dev server is running

3. **vue-template-compiler** (XSS vulnerability)
   - Requires Vue 3 migration
   - Mitigation: Ensure templates are from trusted sources only

## Risk Assessment

### Production Impact
- **Critical:** pbkdf2, sha.js (cryptographic vulnerabilities)
- **High:** axios, express, node-forge (SSRF, DoS, XSS risks)
- **Moderate:** Most other vulnerabilities affect build/dev tools

### Development Impact
- **High:** webpack-dev-server (source code theft - dev only)
- **Moderate:** Various build tool vulnerabilities

## Recommendations

1. **Immediate:** Update all critical and high severity packages
2. **This Sprint:** Update moderate severity packages
3. **Next Quarter:** Plan Vue 3 migration to resolve locked dependencies
4. **Ongoing:** Implement automated dependency scanning and updates

## Notes

- Some vulnerabilities are in development dependencies and don't affect production
- Major version updates (Vue 3, Vuetify 4) require significant refactoring
- Test thoroughly after each batch of updates
- Consider using `npm audit fix` with caution (may introduce breaking changes)
