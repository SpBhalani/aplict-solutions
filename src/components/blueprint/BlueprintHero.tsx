import React, { useState, useEffect } from 'react'
import { MagnifyingGlassIcon, XMarkIcon } from '@heroicons/react/24/outline'
import type { Category } from '@/types/blueprint'

interface BlueprintHeroProps {
    categories: Category[]
    searchQuery: string
    onSearchChange: (query: string) => void
    onCategoryClick: (category: string) => void
}

export default function BlueprintHero({
    categories,
    searchQuery,
    onSearchChange,
    onCategoryClick,
}: BlueprintHeroProps) {
    const [localQuery, setLocalQuery] = useState(searchQuery)

    // Sync prop changes back to local state (e.g., when cleared from elsewhere)
    useEffect(() => {
        setLocalQuery(searchQuery)
    }, [searchQuery])

    // Sync mask with circle positions in real-time using requestAnimationFrame
    useEffect(() => {
        const gridElement = document.getElementById('blueprint-hero-grid');
        const circle1 = document.getElementById('blueprint-circle-1');
        const circle2 = document.getElementById('blueprint-circle-2');

        if (!gridElement || !circle1 || !circle2) return;

        const updateMask = () => {
            const style1 = window.getComputedStyle(circle1);
            const style2 = window.getComputedStyle(circle2);
            const transform1 = style1.transform;
            const transform2 = style2.transform;

            // Parse transform matrix to get translate values
            const getTranslate = (transform: string) => {
                if (transform === 'none') return { x: 0, y: 0 };
                const matrix = transform.match(/matrix\(([^)]+)\)/);
                if (matrix) {
                    const values = matrix[1].split(',').map(v => parseFloat(v.trim()));
                    return { x: values[4] || 0, y: values[5] || 0 };
                }
                return { x: 0, y: 0 };
            };

            const translate1 = getTranslate(transform1);
            const translate2 = getTranslate(transform2);

            gridElement.style.setProperty('--mask-1-x', `${translate1.x}px`);
            gridElement.style.setProperty('--mask-1-y', `${translate1.y}px`);
            gridElement.style.setProperty('--mask-2-x', `${translate2.x}px`);
            gridElement.style.setProperty('--mask-2-y', `${translate2.y}px`);
        };

        // Update on every frame for smooth animation
        let animationFrameId: number;
        const animate = () => {
            updateMask();
            animationFrameId = requestAnimationFrame(animate);
        };

        animate();

        return () => {
            if (animationFrameId) {
                cancelAnimationFrame(animationFrameId);
            }
        };
    }, []);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const val = e.target.value
        setLocalQuery(val)
        onSearchChange(val) // Parent handles debouncing
    }

    const handleClear = () => {
        setLocalQuery('')
        onSearchChange('')
    }

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') {
            onSearchChange(localQuery)
        }
    }

    return (
        <section className="relative w-full overflow-hidden hero-bg-minimal min-h-[60vh] flex items-center justify-center pt-24 pb-16">
            {/* Static Grid Layer - Only visible through circles */}
            <div className="hero-static-grid" id="blueprint-hero-grid" />

            {/* Animated Circular Gradient Orbs */}
            <div className="hero-grid-circle hero-circle-1" id="blueprint-circle-1">
                <div className="hero-circle-gradient" />
            </div>

            <div className="hero-grid-circle hero-circle-2" id="blueprint-circle-2">
                <div className="hero-circle-gradient" />
            </div>

            <div className="relative z-10 max-w-4xl mx-auto px-6 w-full space-y-12 hero-content text-center fade-in-up">
                <div className="space-y-6">
                    <h1 className="font-heading text-5xl md:text-7xl font-bold tracking-tight gradient-text">
                        THE BLUEPRINT
                    </h1>
                    <p className="font-serif italic text-2xl text-forest-mint">
                        Thinking out loud. Building in public.
                    </p>
                    <p className="font-sans text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
                        Insights on engineering, AI, digital transformation and strategy from the team building Aplict Solutions.
                    </p>
                </div>

                <div className="max-w-2xl mx-auto space-y-6">
                    {/* Search Bar */}
                    <div className="relative w-full group">
                        <div className="absolute inset-y-0 left-0 pl-6 flex items-center pointer-events-none">
                            <MagnifyingGlassIcon className="h-6 w-6 text-muted-foreground group-focus-within:text-primary transition-colors" />
                        </div>
                        <input
                            type="text"
                            className="w-full glass rounded-full py-4 pl-14 pr-12 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary border-border transition-all text-lg"
                            placeholder="Search articles, insights..."
                            value={localQuery}
                            onChange={handleInputChange}
                            onKeyDown={handleKeyDown}
                        />
                        {localQuery && (
                            <button
                                onClick={handleClear}
                                className="absolute inset-y-0 right-0 pr-6 flex items-center text-muted-foreground hover:text-foreground transition-colors"
                                aria-label="Clear search"
                            >
                                <XMarkIcon className="h-6 w-6" />
                            </button>
                        )}
                    </div>

                    {/* Quick Category Links */}
                    {categories.length > 0 && (
                        <div className="flex flex-wrap items-center justify-center gap-6 pt-4">
                            {categories.slice(0, 4).map((cat) => (
                                <button
                                    key={cat.slug || cat.name || Math.random().toString()}
                                    onClick={() => onCategoryClick(cat.name)}
                                    className="flex items-center gap-2 text-sm font-medium text-accent hover:text-accent-2 transition-colors"
                                >
                                    <span className="w-1.5 h-1.5 rounded-full bg-accent" />
                                    {cat.name}
                                </button>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </section>
    )
}
