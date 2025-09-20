import * as React from "react";
import { createPortal } from "react-dom";

function sanitizeHTML(html: string): string {
    const template = document.createElement('template');
    template.innerHTML = html;
    Array.from(template.content.querySelectorAll('script, style')).forEach(el => el.remove());
    Array.from(template.content.querySelectorAll('*')).forEach(el => {
        Array.from(el.attributes).forEach(attr => {
            if (attr.name.startsWith('on')) el.removeAttribute(attr.name);
        });
        
        const tagName = el.tagName.toLowerCase();
        if (['p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'div', 'span'].includes(tagName)) {
            const existingStyle = el.getAttribute('style') || '';
            const resetStyles = 'margin: 0; padding: 0; line-height: normal;';
            el.setAttribute('style', resetStyles + (existingStyle ? ' ' + existingStyle : ''));
        }
    });
    return template.innerHTML;
}

interface TooltipContentProps {
    tooltipRef: React.RefObject<HTMLDivElement | null>;
    arrowRef: React.RefObject<HTMLDivElement | null>;
    onMouseEnter: () => void;
    onMouseLeave: () => void;
    tooltipWidth?: number;
    tooltipHeight?: number;
    contentHeightAutoResizable: boolean;
    borderRadius?: number;
    borderWidth?: number;
    borderColor?: string;
    borderStyle?: string;
    buildBoxShadow: () => string;
    buildPadding: () => string;
    getTransition: () => string;
    isAnimating: boolean;
    isVisible: boolean;
    getAnimationTransform: () => string;
    arrowSize: number;
    arrowColor?: string;
    tooltipContent: string;
}

const TooltipContent: React.FC<TooltipContentProps> = ({
    tooltipRef,
    arrowRef,
    onMouseEnter,
    onMouseLeave,
    tooltipWidth,
    tooltipHeight,
    contentHeightAutoResizable,
    borderRadius,
    borderWidth,
    borderColor,
    borderStyle,
    buildBoxShadow,
    buildPadding,
    getTransition,
    isAnimating,
    isVisible,
    getAnimationTransform,
    arrowSize,
    arrowColor,
    tooltipContent
}) => (
    <div
        ref={tooltipRef}
        onMouseEnter={onMouseEnter}
        onMouseLeave={onMouseLeave}
        style={{
            position: 'absolute',
            zIndex: 9999,
            width: tooltipWidth,
            height: contentHeightAutoResizable ? undefined : tooltipHeight,
            background: '#fff',
            color: '#222',
            borderRadius: borderRadius ?? 8,
            borderWidth: borderWidth,
            borderColor: borderColor,
            borderStyle: borderStyle,
            boxShadow: buildBoxShadow(),
            padding: buildPadding(),
            fontSize: 14,
            pointerEvents: 'auto',
            transition: getTransition(),
            opacity: isAnimating ? 1 : (isVisible ? 1 : 0),
            transform: getAnimationTransform(),
            whiteSpace: 'normal',
            wordBreak: 'break-word',
            maxWidth: tooltipWidth ?? 320,
            maxHeight: contentHeightAutoResizable ? undefined : tooltipHeight,
            overflowY: contentHeightAutoResizable ? undefined : 'auto'
        }}
    >
        <div
            ref={arrowRef}
            style={{
                position: 'absolute',
                width: arrowSize,
                height: arrowSize,
                background: arrowColor || '#fff',
                transform: 'rotate(45deg)',
                zIndex: -1
            }}
        />
        <div 
            style={{
                margin: 0,
                padding: 0,
                lineHeight: 'normal'
            }}
            dangerouslySetInnerHTML={{ __html: sanitizeHTML(tooltipContent) }} 
        />
    </div>
);

export interface TooltipControlProps {
    tooltipContent: string;
    placement: 'top' | 'bottom' | 'left' | 'right';
    containerBgColor?: string;
    tooltipWidth?: number;
    tooltipHeight?: number;
    contentHeightAutoResizable?: boolean;
    arrowSize?: number;
    arrowColor?: string;
    tooltipOffset?: number;
    borderWidth?: number;
    borderColor?: string;
    borderStyle?: string;
    borderRadius?: number;
    shadowOffsetX?: number;
    shadowOffsetY?: number;
    shadowBlur?: number;
    shadowSpread?: number;
    shadowColor?: string;
    transitionDuration?: number;
    animationType?: string;
    animationDirection?: string;
    hoverDelay?: number;
    hideDelay?: number;
    paddingTop?: number;
    paddingRight?: number;
    paddingBottom?: number;
    paddingLeft?: number;
    escapeContainer?: boolean;
}

export const TooltipControl: React.FC<TooltipControlProps> = ({
    tooltipContent,
    placement,
    containerBgColor,
    tooltipWidth,
    tooltipHeight,
    contentHeightAutoResizable = true,
    arrowSize = 8,
    arrowColor,
    tooltipOffset = 8,
    borderWidth,
    borderColor,
    borderStyle,
    borderRadius,
    shadowOffsetX,
    shadowOffsetY,
    shadowBlur,
    shadowSpread,
    shadowColor,
    transitionDuration = 200,
    animationType = 'fade',
    animationDirection = 'up',
    hoverDelay = 0,
    hideDelay = 100,
    paddingTop,
    paddingRight,
    paddingBottom,
    paddingLeft,
    escapeContainer = false
}) => {
    const [isContainerHovered, setIsContainerHovered] = React.useState(false);
    const [isTooltipHovered, setIsTooltipHovered] = React.useState(false);
    const [isVisible, setIsVisible] = React.useState(false);
    const [isAnimating, setIsAnimating] = React.useState(false);
    const tooltipRef = React.useRef<HTMLDivElement>(null);
    const targetRef = React.useRef<HTMLDivElement>(null);
    const arrowRef = React.useRef<HTMLDivElement>(null);
    const hideTimeout = React.useRef<NodeJS.Timeout | null>(null);
    const showTimeout = React.useRef<NodeJS.Timeout | null>(null);

    React.useEffect(() => {
        const shouldShow = isContainerHovered || isTooltipHovered;
        
        if (shouldShow && !isVisible) {
            if (showTimeout.current) clearTimeout(showTimeout.current);
            if (hideTimeout.current) clearTimeout(hideTimeout.current);
            
            showTimeout.current = setTimeout(() => {
                setIsVisible(true);
                setIsAnimating(true);
                setTimeout(() => setIsAnimating(false), transitionDuration);
            }, hoverDelay);
        } else if (!shouldShow && isVisible) {
            if (showTimeout.current) clearTimeout(showTimeout.current);
            if (hideTimeout.current) clearTimeout(hideTimeout.current);
            
            hideTimeout.current = setTimeout(() => {
                setIsAnimating(true);
                setTimeout(() => {
                    setIsVisible(false);
                    setIsAnimating(false);
                }, transitionDuration);
            }, hideDelay);
        }
    }, [isContainerHovered, isTooltipHovered, isVisible, hoverDelay, hideDelay, transitionDuration]);

    React.useEffect(() => {
        if (!isVisible || !tooltipRef.current || !targetRef.current || !arrowRef.current) return;
        (async () => {
            const floating = await import('@floating-ui/dom');
            const { computePosition, offset, flip, shift, arrow } = floating;
            
            const strategy = escapeContainer ? 'fixed' : 'absolute';
            const result = await computePosition(targetRef.current!, tooltipRef.current!, {
                placement,
                strategy,
                middleware: [offset(tooltipOffset), flip(), shift(), arrow({ element: arrowRef.current! })]
            });
            
            Object.assign(tooltipRef.current!.style, {
                left: `${result.x}px`,
                top: `${result.y}px`,
                position: strategy
            });
            
            const arrowData = result.middlewareData.arrow;
            if (arrowData) {
                const side = result.placement.split('-')[0] as 'top' | 'bottom' | 'left' | 'right';
                
                const staticSide: Record<string, string> = {
                    top: 'bottom',
                    right: 'left',
                    bottom: 'top',
                    left: 'right',
                };

                Object.assign(arrowRef.current!.style, {
                    left: arrowData.x != null ? `${arrowData.x}px` : '',
                    top: arrowData.y != null ? `${arrowData.y}px` : '',
                    right: '',
                    bottom: '',
                    [staticSide[side]]: `${-(arrowSize / 2)}px`,
                });
            }
        })().catch(() => null);
    }, [isVisible, placement, tooltipContent, arrowSize, tooltipOffset, escapeContainer]);

    React.useEffect(() => {
        const reposition = () => {
            if (!isVisible || !tooltipRef.current || !targetRef.current || !arrowRef.current) return;
            (async () => {
                const floating = await import('@floating-ui/dom');
                const { computePosition, offset, flip, shift, arrow } = floating;
                const result = await computePosition(targetRef.current!, tooltipRef.current!, {
                    placement,
                    middleware: [offset(tooltipOffset), flip(), shift(), arrow({ element: arrowRef.current! })]
                });
                
                Object.assign(tooltipRef.current!.style, {
                    left: `${result.x}px`,
                    top: `${result.y}px`
                });
                
                const arrowData = result.middlewareData.arrow;
                if (arrowData) {
                    const side = result.placement.split('-')[0] as 'top' | 'bottom' | 'left' | 'right';
                    
                    const staticSide: Record<string, string> = {
                        top: 'bottom',
                        right: 'left',
                        bottom: 'top',
                        left: 'right',
                    };

                    Object.assign(arrowRef.current!.style, {
                        left: arrowData.x != null ? `${arrowData.x}px` : '',
                        top: arrowData.y != null ? `${arrowData.y}px` : '',
                        right: '',
                        bottom: '',
                        [staticSide[side]]: `${-(arrowSize / 2)}px`,
                    });
                }
            })().catch(() => null);
        };
        window.addEventListener('resize', reposition);
        window.addEventListener('scroll', reposition, true);
        return () => {
            window.removeEventListener('resize', reposition);
            window.removeEventListener('scroll', reposition, true);
        };
    }, [isVisible, placement, tooltipContent, arrowSize, tooltipOffset]);

    const getAnimationTransform = () => {
        if (animationType === 'scale') {
            return isAnimating ? 'scale(1)' : 'scale(0.8)';
        } else if (animationType === 'slide') {
            const distance = '10px';
            const transforms: Record<string, string> = {
                up: isAnimating ? 'translateY(0)' : `translateY(${distance})`,
                down: isAnimating ? 'translateY(0)' : `translateY(-${distance})`,
                left: isAnimating ? 'translateX(0)' : `translateX(${distance})`,
                right: isAnimating ? 'translateX(0)' : `translateX(-${distance})`
            };
            return transforms[animationDirection] || transforms.up;
        }
        return 'none';
    };

    const getTransition = () => {
        const duration = `${transitionDuration}ms`;
        if (animationType === 'fade') {
            return `opacity ${duration} ease-in-out`;
        } else if (animationType === 'scale') {
            return `opacity ${duration} ease-in-out, transform ${duration} ease-in-out`;
        } else if (animationType === 'slide') {
            return `opacity ${duration} ease-in-out, transform ${duration} ease-in-out`;
        }
        return `opacity ${duration} ease-in-out`;
    };

    const buildPadding = () => {
        if (paddingTop !== undefined || paddingRight !== undefined || paddingBottom !== undefined || paddingLeft !== undefined) {
            const top = paddingTop ?? 0;
            const right = paddingRight ?? 0;
            const bottom = paddingBottom ?? 0;
            const left = paddingLeft ?? 0;
            return `${top}px ${right}px ${bottom}px ${left}px`;
        }
        return '12px';
    };

    const buildBoxShadow = () => {
        if (shadowOffsetX !== undefined || shadowOffsetY !== undefined || shadowBlur !== undefined || shadowSpread !== undefined || shadowColor !== undefined) {
            const offsetX = shadowOffsetX ?? 0;
            const offsetY = shadowOffsetY ?? 2;
            const blur = shadowBlur ?? 12;
            const spread = shadowSpread ?? 0;
            const color = shadowColor ?? 'rgba(0,0,0,0.15)';
            return `${offsetX}px ${offsetY}px ${blur}px ${spread}px ${color}`;
        }
        return '0 2px 12px rgba(0,0,0,0.15)';
    };

    return (
        <div
            style={{
                display: 'block',
                position: 'relative',
                width: '100%',
                height: '100%',
                background: containerBgColor ?? undefined,
                transition: 'background 0.2s',
                left: 0,
                top: 0
            }}
            ref={targetRef}
            onMouseEnter={() => {
                if (hideTimeout.current) clearTimeout(hideTimeout.current);
                if (showTimeout.current) clearTimeout(showTimeout.current);
                setIsContainerHovered(true);
            }}
            onMouseLeave={() => {
                if (showTimeout.current) clearTimeout(showTimeout.current);
                setIsContainerHovered(false);
            }}
        >
            <div style={{ width: '100%', height: '100%' }} />
            {(isVisible || isAnimating) && !escapeContainer && (
                <TooltipContent
                    tooltipRef={tooltipRef}
                    arrowRef={arrowRef}
                    onMouseEnter={() => {
                        if (hideTimeout.current) clearTimeout(hideTimeout.current);
                        if (showTimeout.current) clearTimeout(showTimeout.current);
                        setIsTooltipHovered(true);
                    }}
                    onMouseLeave={() => {
                        if (showTimeout.current) clearTimeout(showTimeout.current);
                        setIsTooltipHovered(false);
                    }}
                    tooltipWidth={tooltipWidth}
                    tooltipHeight={tooltipHeight}
                    contentHeightAutoResizable={contentHeightAutoResizable}
                    borderRadius={borderRadius}
                    borderWidth={borderWidth}
                    borderColor={borderColor}
                    borderStyle={borderStyle}
                    buildBoxShadow={buildBoxShadow}
                    buildPadding={buildPadding}
                    getTransition={getTransition}
                    isAnimating={isAnimating}
                    isVisible={isVisible}
                    getAnimationTransform={getAnimationTransform}
                    arrowSize={arrowSize}
                    arrowColor={arrowColor}
                    tooltipContent={tooltipContent}
                />
            )}
            {(isVisible || isAnimating) && escapeContainer && createPortal(
                <TooltipContent
                    tooltipRef={tooltipRef}
                    arrowRef={arrowRef}
                    onMouseEnter={() => {
                        if (hideTimeout.current) clearTimeout(hideTimeout.current);
                        if (showTimeout.current) clearTimeout(showTimeout.current);
                        setIsTooltipHovered(true);
                    }}
                    onMouseLeave={() => {
                        if (showTimeout.current) clearTimeout(showTimeout.current);
                        setIsTooltipHovered(false);
                    }}
                    tooltipWidth={tooltipWidth}
                    tooltipHeight={tooltipHeight}
                    contentHeightAutoResizable={contentHeightAutoResizable}
                    borderRadius={borderRadius}
                    borderWidth={borderWidth}
                    borderColor={borderColor}
                    borderStyle={borderStyle}
                    buildBoxShadow={buildBoxShadow}
                    buildPadding={buildPadding}
                    getTransition={getTransition}
                    isAnimating={isAnimating}
                    isVisible={isVisible}
                    getAnimationTransform={getAnimationTransform}
                    arrowSize={arrowSize}
                    arrowColor={arrowColor}
                    tooltipContent={tooltipContent}
                />,
                document.body
            )}
        </div>
    );
};
