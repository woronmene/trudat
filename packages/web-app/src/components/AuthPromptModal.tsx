import { signIn } from 'next-auth/react';
import { X } from 'lucide-react';

interface AuthPromptModalProps {
  isOpen: boolean;
  onClose: () => void;
  message?: string;
}

export default function AuthPromptModal({ isOpen, onClose, message }: AuthPromptModalProps) {
  if (!isOpen) return null;

  const handleSignInClick = () => {
    signIn();
  };

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50">
      <div className="rounded-xl p-6 max-w-md w-full max-h-[95vh] overflow-hidden flex flex-col relative" style={{ backgroundColor: 'var(--bg-secondary)' }}>
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-white"
        >
          <X className="w-5 h-5" />
        </button>
        
        <div className="flex-1 overflow-y-auto">
          <h3 className="text-xl font-semibold mb-4 text-white">Join TruDat</h3>
          <p className="text-gray-400 mb-6">
            {message || 'Create an account to vote on polls, participate in discussions, and track your voting history.'}
          </p>
        </div>
        
        <div className="flex gap-4">
          <button
            onClick={handleSignInClick}
            className="flex-1 px-4 py-2 bg-[#8FAADC] text-white rounded-lg hover:bg-[#7A8FC7] transition-colors"
          >
            Sign In / Sign Up
          </button>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-white/10 text-white rounded-lg hover:bg-white/20 transition-colors"
          >
            Maybe Later
          </button>
        </div>
      </div>
    </div>
  );
} 