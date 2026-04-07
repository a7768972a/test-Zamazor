'use client';

import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import Image from 'next/image';
import { ChevronLeft, ChevronRight, X, Play, ZoomIn } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useProductStore } from '@/lib/product-store';
import type { ProductImage } from '@/lib/product-data';

// ============================================================
// Image Magnifier Component (desktop only)
// ============================================================
function ImageMagnifier({
  imageSrc,
  containerRef,
}: {
  imageSrc: string;
  containerRef: React.RefObject<HTMLDivElement | null>;
}) {
  const [isHovering, setIsHovering] = useState(false);
  const [zoomPosition, setZoomPosition] = useState({ x: 50, y: 50 });
  const [cursorPosition, setCursorPosition] = useState({ x: 0, y: 0 });
  const ZOOM_FACTOR = 2.5;

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      const container = containerRef.current;
      if (!container) return;

      const rect = container.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      // Clamp to container bounds
      const clampedX = Math.max(0, Math.min(x, rect.width));
      const clampedY = Math.max(0, Math.min(y, rect.height));

      const xPercent = (clampedX / rect.width) * 100;
      const yPercent = (clampedY / rect.height) * 100;

      setZoomPosition({ x: xPercent, y: yPercent });
      setCursorPosition({ x: clampedX, y: clampedY });
    },
    [containerRef]
  );

  const handleMouseEnter = useCallback(() => setIsHovering(true), []);
  const handleMouseLeave = useCallback(() => setIsHovering(false), []);

  return (
    <div
      className="hidden md:flex absolute inset-0 z-10"
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {/* Cursor lens indicator on main image */}
      {isHovering && (
        <div
          className="pointer-events-none absolute z-20 rounded-full border-2 border-[#C7511F]/60"
          style={{
            width: '120px',
            height: '120px',
            left: `${cursorPosition.x - 60}px`,
            top: `${cursorPosition.y - 60}px`,
          }}
        />
      )}

      {/* Zoom preview area — shown to the right of the main image on desktop */}
      <div
        className={cn(
          'absolute left-full top-0 ml-2 rounded-sm overflow-hidden transition-opacity duration-150',
          isHovering ? 'opacity-100' : 'opacity-0 pointer-events-none'
        )}
        style={{
          width: '100%',
          height: '100%',
          backgroundImage: `url(${imageSrc})`,
          backgroundSize: `${ZOOM_FACTOR * 100}%`,
          backgroundPosition: `${zoomPosition.x}% ${zoomPosition.y}%`,
          backgroundRepeat: 'no-repeat',
          backgroundColor: '#fff',
        }}
      />
    </div>
  );
}

// ============================================================
// Animated Image — handles fade-in via key remount + CSS animation
// ============================================================
function AnimatedImage({
  image,
  className,
  sizes,
  priority,
}: {
  image: ProductImage;
  className?: string;
  sizes: string;
  priority?: boolean;
}) {
  return (
    <div className="animate-in fade-in duration-200 h-full w-full">
      <Image
        src={image.src}
        alt={image.alt}
        fill
        className={className}
        priority={priority}
        sizes={sizes}
      />
    </div>
  );
}

// ============================================================
// Lightbox Modal
// ============================================================
function Lightbox({
  images,
  initialIndex,
  onClose,
}: {
  images: ProductImage[];
  initialIndex: number;
  onClose: () => void;
}) {
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const isTransitioning = useRef(false);

  const currentImage = images[currentIndex];

  const goToImage = useCallback(
    (index: number) => {
      if (index < 0 || index >= images.length || isTransitioning.current) return;
      isTransitioning.current = true;
      setCurrentIndex(index);
      // Brief cooldown to allow the key-remount animation to play
      setTimeout(() => {
        isTransitioning.current = false;
      }, 220);
    },
    [images.length]
  );

  const goPrev = useCallback(() => {
    goToImage(currentIndex - 1 < 0 ? images.length - 1 : currentIndex - 1);
  }, [currentIndex, images.length, goToImage]);

  const goNext = useCallback(() => {
    goToImage((currentIndex + 1) % images.length);
  }, [currentIndex, images.length, goToImage]);

  const handleBackdropClick = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (e.target === e.currentTarget) onClose();
    },
    [onClose]
  );

  // Keyboard navigation — subscribes to external event source (keyboard)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      switch (e.key) {
        case 'Escape':
          onClose();
          break;
        case 'ArrowLeft':
          goPrev();
          break;
        case 'ArrowRight':
          goNext();
          break;
      }
    };

    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose, goPrev, goNext]);

  if (!currentImage) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 animate-in fade-in duration-150"
      onClick={handleBackdropClick}
      role="dialog"
      aria-modal="true"
      aria-label="Image lightbox"
    >
      {/* Close button */}
      <button
        onClick={onClose}
        className="absolute top-4 right-4 z-50 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white backdrop-blur-sm transition-colors hover:bg-white/20 focus:outline-none focus:ring-2 focus:ring-white/40"
        aria-label="Close lightbox"
      >
        <X className="h-6 w-6" />
      </button>

      {/* Image counter */}
      <div className="absolute top-4 left-4 z-50 rounded-full bg-white/10 px-3 py-1.5 text-sm text-white backdrop-blur-sm">
        {currentIndex + 1} of {images.length}
      </div>

      {/* Previous arrow */}
      {images.length > 1 && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            goPrev();
          }}
          className="absolute left-4 z-50 flex h-12 w-12 items-center justify-center rounded-full bg-white/10 text-white backdrop-blur-sm transition-colors hover:bg-white/20 focus:outline-none focus:ring-2 focus:ring-white/40"
          aria-label="Previous image"
        >
          <ChevronLeft className="h-6 w-6" />
        </button>
      )}

      {/* Main image — key triggers remount + fade-in animation */}
      <div className="relative h-[80vh] w-[80vw] max-w-4xl">
        <AnimatedImage
          key={`lightbox-${currentImage.id}`}
          image={currentImage}
          className="object-contain"
          sizes="(max-width: 768px) 90vw, 80vw"
          priority
        />

        {/* Video play indicator */}
        {currentImage.isVideo && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-white/20 backdrop-blur-sm">
              <Play className="h-8 w-8 text-white ml-1" fill="white" />
            </div>
          </div>
        )}
      </div>

      {/* Next arrow */}
      {images.length > 1 && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            goNext();
          }}
          className="absolute right-4 z-50 flex h-12 w-12 items-center justify-center rounded-full bg-white/10 text-white backdrop-blur-sm transition-colors hover:bg-white/20 focus:outline-none focus:ring-2 focus:ring-white/40"
          aria-label="Next image"
        >
          <ChevronRight className="h-6 w-6" />
        </button>
      )}

      {/* Thumbnail strip at bottom */}
      {images.length > 1 && (
        <div className="absolute bottom-4 left-1/2 z-50 flex -translate-x-1/2 gap-1.5 overflow-hidden rounded-lg bg-white/10 p-2 backdrop-blur-sm">
          {images.map((img, index) => (
            <button
              key={img.id}
              onClick={(e) => {
                e.stopPropagation();
                goToImage(index);
              }}
              className={cn(
                'relative h-12 w-12 flex-shrink-0 overflow-hidden rounded transition-all',
                index === currentIndex
                  ? 'ring-2 ring-white opacity-100'
                  : 'opacity-50 hover:opacity-80'
              )}
            >
              <Image
                src={img.src}
                alt={img.alt}
                fill
                className="object-cover"
                sizes="48px"
              />
              {img.isVideo && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                  <Play className="h-4 w-4 text-white" fill="white" />
                </div>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// ============================================================
// Thumbnail Strip
// ============================================================
function ThumbnailStrip({
  images,
  selectedIndex,
  onSelect,
}: {
  images: ProductImage[];
  selectedIndex: number;
  onSelect: (index: number) => void;
}) {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const checkScrollability = useCallback(() => {
    const container = scrollContainerRef.current;
    if (!container) return;
    setCanScrollLeft(container.scrollLeft > 2);
    setCanScrollRight(
      container.scrollLeft <
        container.scrollWidth - container.clientWidth - 2
    );
  }, []);

  // Subscribe to scroll & resize events from external DOM
  useEffect(() => {
    checkScrollability();
    const container = scrollContainerRef.current;
    if (!container) return;
    container.addEventListener('scroll', checkScrollability, { passive: true });
    window.addEventListener('resize', checkScrollability);
    return () => {
      container.removeEventListener('scroll', checkScrollability);
      window.removeEventListener('resize', checkScrollability);
    };
  }, [checkScrollability, images.length]);

  // Scroll selected thumbnail into view — sync DOM with React state
  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return;
    const thumb = container.children[selectedIndex] as HTMLElement | undefined;
    if (!thumb) return;
    thumb.scrollIntoView({
      behavior: 'smooth',
      block: 'nearest',
      inline: 'center',
    });
  }, [selectedIndex]);

  const scroll = useCallback((direction: 'left' | 'right') => {
    const container = scrollContainerRef.current;
    if (!container) return;
    const scrollAmount = 200;
    container.scrollBy({
      left: direction === 'left' ? -scrollAmount : scrollAmount,
      behavior: 'smooth',
    });
  }, []);

  const showArrows = canScrollLeft || canScrollRight;

  return (
    <div className="relative mt-3 flex items-center gap-1">
      {/* Left scroll arrow */}
      {showArrows && canScrollLeft && (
        <button
          onClick={() => scroll('left')}
          className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-sm border border-[#DDD] bg-white text-[#0F1111] transition-colors hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-[#C7511F]/30"
          aria-label="Scroll thumbnails left"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
      )}

      {/* Thumbnail container */}
      <div
        ref={scrollContainerRef}
        className="flex gap-2 overflow-x-auto scroll-smooth py-1"
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
      >
        {images.map((image, index) => (
          <button
            key={image.id}
            onClick={() => onSelect(index)}
            onMouseEnter={() => onSelect(index)}
            className={cn(
              'relative flex-shrink-0 overflow-hidden rounded-sm border-2 bg-white transition-all duration-150',
              'h-[52px] w-[52px]',
              index === selectedIndex
                ? 'border-[#0F1111]'
                : 'border-[#DDD] hover:border-[#C7511F]'
            )}
            aria-label={`View image ${index + 1}: ${image.alt}`}
          >
            <Image
              src={image.src}
              alt={image.alt}
              fill
              className="object-contain p-0.5"
              sizes="52px"
            />
            {/* Video overlay */}
            {image.isVideo && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/20">
                <Play className="h-4 w-4 text-white" fill="white" />
              </div>
            )}
          </button>
        ))}
      </div>

      {/* Right scroll arrow */}
      {showArrows && canScrollRight && (
        <button
          onClick={() => scroll('right')}
          className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-sm border border-[#DDD] bg-white text-[#0F1111] transition-colors hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-[#C7511F]/30"
          aria-label="Scroll thumbnails right"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}

// ============================================================
// Main Image Gallery Component
// ============================================================
export default function ImageGallery() {
  const selectedImageIndex = useProductStore((s) => s.selectedImageIndex);
  const setSelectedImage = useProductStore((s) => s.setSelectedImage);
  const currentSKU = useProductStore((s) => s.currentSKU);
  const openLightbox = useProductStore((s) => s.openLightbox);
  const closeLightbox = useProductStore((s) => s.closeLightbox);
  const lightboxOpen = useProductStore((s) => s.lightboxOpen);
  const lightboxIndex = useProductStore((s) => s.lightboxIndex);

  const mainContainerRef = useRef<HTMLDivElement>(null);

  const sku = useMemo(() => currentSKU(), [currentSKU]);
  const images = useMemo(() => sku?.images ?? [], [sku]);

  // Current image to display
  const currentImage = useMemo(
    () => images[selectedImageIndex] ?? null,
    [images, selectedImageIndex]
  );

  const handleThumbnailSelect = useCallback(
    (index: number) => {
      if (index !== selectedImageIndex) {
        setSelectedImage(index);
      }
    },
    [selectedImageIndex, setSelectedImage]
  );

  const handleMainImageClick = useCallback(() => {
    openLightbox(selectedImageIndex);
  }, [openLightbox, selectedImageIndex]);

  const handleLightboxClose = useCallback(() => {
    closeLightbox();
  }, [closeLightbox]);

  if (!currentImage) {
    return (
      <div className="flex aspect-square w-full items-center justify-center rounded-sm border border-[#DDD] bg-white">
        <span className="text-sm text-gray-400">No images available</span>
      </div>
    );
  }

  return (
    <>
      {/* Main image + thumbnails container */}
      <div className="flex w-full flex-col">
        {/* Main image area with magnifier */}
        <div
          ref={mainContainerRef}
          className="relative aspect-square w-full cursor-zoom-in overflow-hidden rounded-sm border border-[#DDD] bg-white"
          onClick={handleMainImageClick}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              handleMainImageClick();
            }
          }}
          aria-label="View larger image"
        >
          {/* Animated image — key triggers remount + CSS fade-in animation */}
          <AnimatedImage
            key={`main-${currentImage.id}`}
            image={currentImage}
            className="object-contain p-4"
            sizes="(max-width: 768px) 100vw, 50vw"
            priority
          />

          {/* Zoom icon indicator (mobile only) */}
          <div className="absolute bottom-3 right-3 flex h-8 w-8 items-center justify-center rounded-full bg-white/80 text-[#0F1111] shadow-sm md:hidden">
            <ZoomIn className="h-4 w-4" />
          </div>

          {/* Video play indicator */}
          {currentImage.isVideo && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-black/20">
                <Play className="h-8 w-8 text-white ml-1" fill="white" />
              </div>
            </div>
          )}

          {/* Image magnifier (desktop only) */}
          <ImageMagnifier
            imageSrc={currentImage.src}
            containerRef={mainContainerRef}
          />
        </div>

        {/* Thumbnail strip */}
        {images.length > 1 && (
          <ThumbnailStrip
            images={images}
            selectedIndex={selectedImageIndex}
            onSelect={handleThumbnailSelect}
          />
        )}
      </div>

      {/* Lightbox */}
      {lightboxOpen && (
        <Lightbox
          images={images}
          initialIndex={lightboxIndex}
          onClose={handleLightboxClose}
        />
      )}
    </>
  );
}
