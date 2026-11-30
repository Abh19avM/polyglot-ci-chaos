package com.polyglot;

public class Calculator {

    /**
     * Checks if two invoice amounts / quota totals are identical.
     *
     * SUBTLE JAVA GOTCHA: Integer Cache & Reference Equality.
     * The JVM caches Integer objects in the range [-128, 127] via Integer.valueOf().
     * Using `==` on wrapper objects tests reference identity, NOT value equality.
     *
     * - For values in [-128, 127], autoboxing returns the same cached reference: `a == b` is TRUE.
     * - For values > 127 (or < -128), autoboxing allocates distinct heap objects: `a == b` is FALSE!
     */
    public static boolean areEqual(Integer a, Integer b) {
        if (a == null || b == null) {
            return a == b;
        }
        // BUG: Reference equality used instead of Objects.equals(a, b) or a.equals(b)
        return a == b;
    }

    public static Integer calculateTax(Integer subtotal, double rate) {
        if (subtotal == null) return 0;
        return (int) Math.round(subtotal * rate);
    }

    public static Integer applyDiscount(Integer amount, Integer discount) {
        if (amount == null) return 0;
        if (discount == null) return amount;
        return Math.max(0, amount - discount);
    }
}
