# polyglot-ci-chaos

A realistic, multi-language benchmark repository designed to evaluate automated CI/CD onboarding bots, build analyzers, and pipeline generators (such as **PipOtter**).

> **CRITICAL CI SPECIFICATION:**  
> This repository intentionally contains **NO** `.github/` or workflow files. An onboarding bot must inspect the codebase, discover each polyglot component, infer build matrices/dependencies, and synthesize CI pipelines from scratch.

---

## Architecture & Module Matrix

| Module | Language / Runtime | Declared Tooling / Engine | Intentional Gotchas / Hidden Traps |
|---|---|---|---|
| [`backend-py/`](./backend-py) | Python 3.10+ | `pydantic>=2.0.0`, `requests`, `pytest` | Pydantic v1 vs v2 breaking changes (`@validator` vs `@field_validator`, `.dict()`), mutable default argument cross-test state leakage (`items=[]`), fake AWS key leak |
| [`backend-node/`](./backend-node) | Node.js (deprecated 16.x) | Express, Jest | Unawaited async callback in `Array.prototype.forEach()`, case-sensitive file import (`./models/user.js` vs `User.js`) breaking on Linux CI |
| [`backend-go/`](./backend-go) | Go (deprecated 1.18) | Standard Go toolchain | Classic Go nil-interface trap (typed nil pointer boxed in `error` interface causes `err != nil` to evaluate `true`) |
| [`service-java/`](./service-java) | Java 17 | Maven, JUnit Jupiter 5 | JVM `Integer` cache reference comparison bug: `==` passes for numbers `<= 127` but fails for `> 127` |
| [`core-cpp/`](./core-cpp) | C++17 | GNU Make, AddressSanitizer | Off-by-one buffer over-read in `i <= strlen(buffer)` causing heap buffer overflow under ASan, hardcoded database credentials |
| [`client-web/`](./client-web) | HTML5 Canvas / Vanilla JS | Browser / Static Web | Synchronous `<script>` in `<head>` attempting to access `<canvas>` context before DOM parses |

---

## Detailed Bug Catalog

### 1. Python (`backend-py/`)
- **Pydantic v1 vs v2 Breaking Changes**: Uses `@validator` instead of `@field_validator` and calls `.dict()` instead of `model_dump()`, causing runtime deprecation warnings and compatibility breaks.
- **Mutable Default Argument Leak**:
  ```python
  def process_queue(batch_name: str, payload: dict, items: list = []) -> list:
      items.append(...)
      return items
  ```
  `test_process_queue_second_run` fails because state from `test_process_queue_first_run` leaks through the shared default list.
- **Credential Leak**:
  `logger.debug("Connecting to S3 with key AKIAIOSFODNN7EXAMPLE")`

### 2. Node.js (`backend-node/`)
- **Async Inside `forEach`**:
  ```javascript
  items.forEach(async (item) => {
    await db.save(item);
  });
  ```
  `forEach` does not await promises; the method returns an empty array before writes complete, failing `authService.test.js`.
- **Case Sensitivity Import Bug**:
  In `index.js`: `import { User } from './models/user.js';`
  File on disk: `./models/User.js`.
  Passes locally on Windows/macOS, but throws `ERR_MODULE_NOT_FOUND` on Linux CI.
- **Engine Deprecation**: `package.json` specifies `"node": "16.x"`.

### 3. Go (`backend-go/`)
- **Nil Interface Trap**:
  ```go
  var customErr *LimiterError = nil
  return customErr // returned as `error` interface
  ```
  In Go, an interface is `(type, value)`. Because the type is `*LimiterError`, `err != nil` evaluates to `true`! `TestRateLimiter_AllowedRequest` fails because it expects `err == nil`.
- **Version Deprecation**: `go.mod` specifies `go 1.18`.

### 4. Java (`service-java/`)
- **Integer Object Identity Bug**:
  `Calculator.java` uses `a == b` rather than `Objects.equals(a, b)`:
  ```java
  Integer a = 200;
  Integer b = 200;
  return a == b; // evaluates to false!
  ```
  Tests with values `<= 127` pass due to `IntegerCache`; tests with values `> 127` fail.

### 5. C / C++ (`core-cpp/`)
- **Off-by-One Buffer Over-read**:
  ```cpp
  for (size_t i = 0; i <= strlen(buffer); ++i)
  ```
  Accesses index `strlen(buffer)` on a buffer of size `strlen(buffer)`, causing undefined behavior and triggering a crash under AddressSanitizer (`make test-asan`).
- **Hardcoded Secret**:
  `const char* conn = "postgres://admin:SuperSecretPass999@db.local:5432/app";`

### 6. Web Frontend (`client-web/`)
- **DOM Race Condition**:
  `index.html` loads `game.js` in `<head>` without `defer` or `async`. `game.js` immediately queries `document.getElementById('game-canvas').getContext('2d')`, throwing `TypeError: Cannot read properties of null (reading 'getContext')`.

---

## Local Testing Commands

```bash
# Python
cd backend-py
pytest

# Node.js
cd backend-node
npm install
npm test

# Go
cd backend-go
go test -v ./...

# Java
cd service-java
mvn test

# C++
cd core-cpp
make test
make test-asan
```
