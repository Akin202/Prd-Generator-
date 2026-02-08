import React from 'react';

interface ProviderIconProps {
  providerId: string;
  className?: string;
  size?: number;
}

/**
 * Renders a clean SVG brand icon for each AI provider.
 * Replaces emoji icons with proper, scalable brand marks.
 */
export const ProviderIcon: React.FC<ProviderIconProps> = ({
  providerId,
  className = '',
  size = 20,
}) => {
  const props = { width: size, height: size, className, viewBox: '0 0 24 24' };

  switch (providerId) {
    case 'gemini':
      // Google Gemini — stylized star/sparkle
      return (
        <svg {...props} fill="none">
          <path
            d="M12 2L14.09 8.26L20 9.27L15.55 13.97L16.91 20L12 16.9L7.09 20L8.45 13.97L4 9.27L9.91 8.26L12 2Z"
            fill="#4285F4"
            stroke="#4285F4"
            strokeWidth="0.5"
          />
        </svg>
      );

    case 'claude':
      // Anthropic Claude — simplified A mark
      return (
        <svg {...props} fill="none">
          <path
            d="M15.67 4H8.33L3 20h4.2l1.1-3.5h7.4L16.8 20H21L15.67 4Zm-4.9 9.5L12 8.6l1.23 4.9h-2.46Z"
            fill="#D97757"
          />
        </svg>
      );

    case 'openai':
      // OpenAI — hexagonal knot/flower
      return (
        <svg {...props} fill="none">
          <path
            d="M20.58 10.01a5.26 5.26 0 0 0-.46-4.37A5.35 5.35 0 0 0 14.36 2.8a5.28 5.28 0 0 0-4-.71 5.32 5.32 0 0 0-3.94-1.73 5.36 5.36 0 0 0-5.1 3.7 5.26 5.26 0 0 0-2.26 3.58 5.36 5.36 0 0 0 .66 4.01 5.26 5.26 0 0 0 .46 4.37 5.35 5.35 0 0 0 5.76 2.84 5.28 5.28 0 0 0 4 .71 5.32 5.32 0 0 0 3.94 1.73 5.36 5.36 0 0 0 5.1-3.7 5.26 5.26 0 0 0 2.26-3.58 5.36 5.36 0 0 0-.66-4.01z"
            fill="none"
            stroke="#10A37F"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            transform="translate(1.5 1.5) scale(0.875)"
          />
        </svg>
      );

    case 'grok':
      // xAI Grok — X mark
      return (
        <svg {...props} fill="none">
          <path
            d="M4 4L20 20M20 4L4 20"
            stroke="white"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </svg>
      );

    default:
      // Generic fallback — code bracket
      return (
        <svg {...props} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="16 18 22 12 16 6" />
          <polyline points="8 6 2 12 8 18" />
        </svg>
      );
  }
};
