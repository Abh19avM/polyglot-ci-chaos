package limiter

import (
	"testing"
	"time"
)

func TestRateLimiter_AllowedRequest(t *testing.T) {
	rl := NewRateLimiter(5, 1*time.Minute)

	// First request within limit should succeed with nil error
	err := rl.CheckRateLimit("user-test-1")

	// FAILING ASSERTION:
	// Go's interface comparison sees: (type=*LimiterError, value=nil) != nil
	// So err != nil is TRUE even though customErr inside was nil!
	if err != nil {
		t.Fatalf(
			"Expected nil error for request within limits, but got non-nil interface: %v (type=%T, is-nil-ptr=%t)",
			err,
			err,
			err == (*LimiterError)(nil),
		)
	}
}

func TestRateLimiter_ExceedLimit(t *testing.T) {
	rl := NewRateLimiter(2, 1*time.Minute)

	_ = rl.CheckRateLimit("user-test-2")
	_ = rl.CheckRateLimit("user-test-2")

	// 3rd request must fail
	err := rl.CheckRateLimit("user-test-2")
	if err == nil {
		t.Fatalf("Expected rate limit error on 3rd request, got nil")
	}

	expectedCode := 429
	if limErr, ok := err.(*LimiterError); !ok || limErr.Code != expectedCode {
		t.Fatalf("Expected LimiterError with code %d, got %+v", expectedCode, err)
	}
}
