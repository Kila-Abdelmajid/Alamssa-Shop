// components/Account/AuthModal.tsx
import { AnimatePresence, motion } from 'framer-motion';

import Login from './Login';
import SignUp from './SignUp';
import { useState } from 'react';

interface AuthModalProps {
  onClose: () => void;
  onLoginSuccess?: () => void; // Ajoutez cette ligne
}

const AuthModal = ({ onClose, onLoginSuccess }: AuthModalProps) => {
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('signup');

  return (
    <AnimatePresence mode='wait'>
      <div className="fixed inset-0 z-50">
        {/* Overlay avec click to close */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/50 backdrop-blur-sm"
          onClick={onClose} // Fermer en cliquant à l'extérieur
        />
        
        <AnimatePresence mode='wait'>
          {authMode === 'signup' && (
            <SignUp 
              key="signup"
              onClose={onClose} // Passer la fonction de fermeture
              onSwitchMode={() => setAuthMode('login')}
            />
          )}
          
             {authMode === 'login' && (
       <Login 
    key="login"
    onClose={onClose}
    onSwitchMode={() => setAuthMode('signup')}
    onLoginSuccess={onLoginSuccess} // Bien transmettre la prop
  />
    )}

        </AnimatePresence>
      </div>
    </AnimatePresence>
  );
};

export default AuthModal;