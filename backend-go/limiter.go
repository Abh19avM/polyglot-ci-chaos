package limiter

import (
	"fmt"
	"sync"
	"time"
)

// LimiterError represents a domain error in rate limiting
type LimiterError struct {
	Code    int
	Message string
	RetryIn time.Duration
}

func (e *LimiterError) Error() string {
	return fmt.Sprintf("rate limit violation (%d): %s (retry after %s)", e.Code, e.Message, e.RetryIn)
}

type RateLimiter struct {
	mu          sync.Mutex
	maxRequests int
	window      time.Duration
	clients     map[string][]time.Time
}

func NewRateLimiter(maxRequests int, window time.Duration) *RateLimiter {
	return &RateLimiter{
		maxRequests: maxRequests,
		window:      window,
		clients:     make(map[string][]time.Time),
	}
}

// CheckRateLimit verifies if a client is within allowed request thresholds.
//
// NOTORIOUS GO GOTCHA: The Nil-Interface Trap.
// An interface value in Go consists of two components: (concrete_type, concrete_value).
// An interface is only equal to `nil` if BOTH its type and value are nil.
// Here, `var customErr *LimiterError = nil` has concrete type `*LimiterError` and value `nil`.
// When returned as the `error` interface, the interface holds `(*LimiterError, nil)`.
// Therefore, the check `if err != nil` on the caller's end EVALUATES TO TRUE!
func (rl *RateLimiter) CheckRateLimit(clientID string) error {
	rl.mu.Lock()
	defer rl.mu.Unlock()

	var customErr *LimiterError = nil

	now := time.Now()
	cutoff := now.Add(-rl.window)

	// Clean up old timestamps
	var recent []time.Time
	for _, t := range rl.clients[clientID] {
		if t.After(cutoff) {
			recent = append(recent, t)
		}
	}

	if len(recent) >= rl.maxRequests {
		customErr = &LimiterError{
			Code:    429,
			Message: "Too Many Requests",
			RetryIn: rl.window,
		}
		return customErr
	}

	recent = append(recent, now)
	rl.clients[clientID] = recent

	// BUG: Returning typed nil pointer as `error` interface!
	// Should be: return nil
	return customErr
}
