"use client";

import { useEffect, useState } from "react";

/**
 * Resolve a CSS variable to its computed color value.
 * Theme uses oklch() format, not hsl() — we read the actual computed color
 * from a temporary element that uses the CSS variable.
 */
export function useCssVar(varName: string, fallback: string) {
    const [value, setValue] = useState(fallback);

    useEffect(() => {
        function resolve() {
            // Create a temp element that uses the CSS var, then read computed color
            const el = document.createElement("div");
            el.style.color = `var(${varName})`;
            el.style.display = "none";
            document.body.appendChild(el);
            const computed = getComputedStyle(el).color;
            document.body.removeChild(el);
            if (computed) setValue(computed);
        }
        resolve();

        // Re-read when theme changes (dark/light toggle mutates the class)
        const observer = new MutationObserver(() => resolve());
        observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
        return () => observer.disconnect();
    }, [varName]);

    return value;
}
