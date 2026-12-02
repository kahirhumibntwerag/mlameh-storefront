import React from 'react';
import { createPortal } from 'react-dom';
import { useModalLock } from '../hooks/useModalLock';

interface ModalPortalProps {
  isOpen: boolean;
  onClose: () => void;
  children: React.ReactNode;
}

/**
 * Portals any sidebar, drawer, or modal directly to document.body outside #app-main-shell,
 * while locking background scroll and setting #app-main-shell `inert` so zero background
 * interactions (clicks, taps, scrolling, or keyboard focus) can pass through.
 */
export const ModalPortal: React.FC<ModalPortalProps> = ({ isOpen, onClose, children }) => {
  useModalLock(isOpen, onClose);
  if (!isOpen || typeof document === 'undefined') return null;
  return createPortal(children, document.body);
};
