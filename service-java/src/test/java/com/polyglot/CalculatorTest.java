package com.polyglot;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

public class CalculatorTest {

    @Test
    @DisplayName("Equality check succeeds for small integers within [-128, 127]")
    void testEqualitySmallNumbers() {
        Integer a = 100;
        Integer b = 100;
        // Passes because 100 is cached in java.lang.Integer.IntegerCache
        assertTrue(Calculator.areEqual(a, b), "Integers with value 100 should be equal");
    }

    @Test
    @DisplayName("Equality check succeeds for negative numbers within cache")
    void testEqualityNegativeCached() {
        Integer a = -50;
        Integer b = -50;
        assertTrue(Calculator.areEqual(a, b), "Integers with value -50 should be equal");
    }

    @Test
    @DisplayName("FAILING TEST: Equality check fails silently for values > 127 due to == comparison")
    void testEqualityLargeNumbers() {
        Integer a = 200;
        Integer b = 200;
        // FAILS: Autoboxing produces two distinct heap objects for 200.
        // `a == b` evaluates to false, failing this assertion.
        assertTrue(Calculator.areEqual(a, b), "Integers with value 200 should evaluate as equal");
    }

    @Test
    @DisplayName("FAILING TEST: Equality check fails for 128 boundary value")
    void testEqualityBoundaryValue() {
        Integer a = 128;
        Integer b = 128;
        // FAILS: 128 is right outside the default 127 upper bound of IntegerCache
        assertTrue(Calculator.areEqual(a, b), "Integers with boundary value 128 should evaluate as equal");
    }
}
