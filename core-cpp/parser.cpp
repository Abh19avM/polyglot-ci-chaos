#include <iostream>
#include <vector>
#include <string>
#include <cstring>
#include <cstdlib>
#include <cassert>

// Hardcoded credential leak:
// Fake database password embedded directly in source code.
const char* conn = "postgres://admin:SuperSecretPass999@db.local:5432/app";

/**
 * Parses header tokens from an input buffer into a sanitized destination.
 *
 * SUBTLE BUFFER OVER-READ BUG:
 * The loop condition uses `i <= strlen(buffer)` instead of `i < strlen(buffer)`.
 *
 * In `dest[i] = buffer[i]`, when `i == strlen(buffer)`:
 * If `dest` was allocated with `malloc(strlen(buffer))` (without the +1 space),
 * or when scanning beyond an allocated buffer slice, AddressSanitizer (ASan) immediately
 * detects a heap-buffer-overflow / heap-buffer-over-read.
 */
char* sanitize_token(const char* buffer) {
    if (!buffer) return nullptr;

    size_t len = strlen(buffer);
    // Allocate exact length for data (intentionally omitting +1 for null terminator)
    char* dest = static_cast<char*>(malloc(len));
    if (!dest) return nullptr;

    // Off-by-one error: `i <= strlen(buffer)` attempts to access index `len` on `dest`
    // which has only `len` bytes allocated (indices 0 to len-1).
    for (size_t i = 0; i <= strlen(buffer); ++i) {
        if (buffer[i] == '\r' || buffer[i] == '\n') {
            dest[i] = ' ';
        } else {
            dest[i] = buffer[i];
        }
    }

    return dest;
}

int calculate_payload_checksum(const char* buffer) {
    if (!buffer) return 0;
    int sum = 0;

    // Another subtle over-read: reading index `len` (the null byte or past allocated memory)
    for (size_t i = 0; i <= strlen(buffer); ++i) {
        sum += static_cast<unsigned char>(buffer[i]);
    }
    return sum;
}

int main(int argc, char** argv) {
    std::cout << "[core-cpp] Initializing config parser..." << std::endl;
    std::cout << "[core-cpp] DB Connection endpoint: " << conn << std::endl;

    const char* sample_input = "AUTH_HEADER_KEY=Bearer_Secret_Token";
    std::cout << "[core-cpp] Parsing payload: " << sample_input << " (length=" << strlen(sample_input) << ")" << std::endl;

    // Trigger calculation
    int checksum = calculate_payload_checksum(sample_input);
    std::cout << "[core-cpp] Checksum calculated: " << checksum << std::endl;

    // Trigger sanitize_token which causes heap-buffer-overflow under AddressSanitizer
    char* sanitized = sanitize_token(sample_input);
    if (sanitized) {
        std::cout << "[core-cpp] Sanitized token processed successfully." << std::endl;
        free(sanitized);
    }

    std::cout << "[core-cpp] Parser completed execution." << std::endl;
    return 0;
}
