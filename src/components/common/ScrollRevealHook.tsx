'use client';

import { useEffect } from 'react';

export default function ScrollRevealHook() {
    useEffect(() => {
        if (typeof window === 'undefined') return;

        // Enhanced Scroll Reveal Observer with smooth animations
        const observerOptions = {
            threshold: 0,
            rootMargin: '300px 0px 300px 0px' // Very large margin to catch elements early
        };

        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    const target = entry.target as HTMLElement;
                    target.classList.add('visible');
                    target.style.willChange = 'transform, opacity';
                    observer.unobserve(target);
                }
            });
        }, observerOptions);

        // Function to make elements visible if they're in or near viewport
        const checkAndRevealElements = () => {
            const allElements = document.querySelectorAll('.scroll-reveal, .fade-in-up');
            const viewportHeight = window.innerHeight || document.documentElement.clientHeight;

            allElements.forEach((el) => {
                // Skip if already processed
                if (el.classList.contains('processed')) return;
                el.classList.add('processed');

                const rect = el.getBoundingClientRect();
                // Very generous check - if element is anywhere near viewport, make it visible
                // This ensures all sections below hero are visible on first load
                if (rect.top < viewportHeight + 2000) {
                    // Element is near viewport - make it visible
                    const htmlEl = el as HTMLElement;
                    htmlEl.classList.add('visible');
                    htmlEl.classList.remove('hidden');
                    htmlEl.style.willChange = 'transform, opacity';
                } else {
                    // Element is far from viewport - hide it and observe
                    el.classList.add('hidden');
                    el.classList.remove('visible');
                    observer.observe(el);
                }
            });
        };

        // Initialize immediately
        checkAndRevealElements();

        // 1. Re-run on a slight delay to catch late-rendering Client Components
        const timeouts = [
            setTimeout(checkAndRevealElements, 100),
            setTimeout(checkAndRevealElements, 500),
            setTimeout(checkAndRevealElements, 1000)
        ];

        // 2. Set up a MutationObserver to watch for new elements added to the DOM (like lazy-loaded components)
        const mutationObserver = new MutationObserver((mutations) => {
            let shouldCheck = false;
            for (const mutation of mutations) {
                if (mutation.addedNodes.length > 0) {
                    shouldCheck = true;
                    break;
                }
            }
            if (shouldCheck) {
                checkAndRevealElements();
            }
        });

        mutationObserver.observe(document.body, {
            childList: true,
            subtree: true
        });

        // Performance optimization: Remove will-change after animation
        const handleAnimationEnd = (e: Event) => {
            (e.target as HTMLElement).style.willChange = 'auto';
        };

        const animatedElements = document.querySelectorAll('.scroll-reveal, .fade-in-up');
        animatedElements.forEach((el) => {
            el.addEventListener('animationend', handleAnimationEnd, { once: true });
        });

        return () => {
            observer.disconnect();
            mutationObserver.disconnect();
            timeouts.forEach(clearTimeout);
            animatedElements.forEach((el) => {
                el.removeEventListener('animationend', handleAnimationEnd);
            });
        };
    }, []);

    return null;
}
