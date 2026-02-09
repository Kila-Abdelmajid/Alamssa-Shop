import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FaUser, FaEnvelope, FaPhone, FaSignOutAlt, FaTimes, 
  FaCrown, FaUserShield, FaUserCircle
} from 'react-icons/fa';

interface UserData {
  user_id: number;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  role: string;
}

type UserProfileProps = {
  onLogout: () => void;
};

// eslint-disable-next-line @typescript-eslint/no-unused-vars
const UserProfile = ({ onLogout }: UserProfileProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [userData, setUserData] = useState<UserData | null>(null);

  useEffect(() => {
    const user = sessionStorage.getItem('user');
    if (user) {
      try {
        setUserData(JSON.parse(user));
      } catch (e) {
        console.error("Error parsing user data", e);
      }
    }
  }, []);

  const handleLogout = () => {
    sessionStorage.removeItem('user');
    onLogout();
    window.location.href = '/';
  };

  if (!userData) return null;

  const RoleIcon = userData.role === 'admin' ? FaCrown : 
                   userData.role === 'moderator' ? FaUserShield : FaUserCircle;

  const roleColors = {
    admin: 'from-yellow-500 to-orange-500',
    moderator: 'from-blue-500 to-cyan-500',
    user: 'from-indigo-500 to-purple-500'
  };

  return (
    <div className="relative">
      {/* Bouton du profil */}
      <motion.button 
        onClick={() => setIsOpen(true)}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        className="relative group"
      >
        <div className="absolute inset-0 bg-gradient-to-r from-indigo-600 to-purple-600 
                      rounded-full blur opacity-0 group-hover:opacity-70 transition-opacity" />
        <div className="relative flex items-center justify-center w-10 h-10 rounded-full 
                      bg-gradient-to-br from-gray-700 to-gray-800 border border-gray-600/50 
                      text-gray-200 shadow-lg">
          <FaUser className="w-5 h-5" />
        </div>
        <div className="absolute -top-1 -right-1 w-3 h-3 bg-gradient-to-r from-indigo-500 to-purple-500 
                      rounded-full border-2 border-gray-900" />
      </motion.button>

      {/* Modal du profil */}
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 bg-gradient-to-br from-gray-900/90 via-indigo-900/70 to-purple-900/80 
                        backdrop-blur-xl z-40"
            />
            
            {/* Modal */}
            <div className="fixed inset-0 flex items-center justify-center z-50 p-4">
              <motion.div
                initial={{ scale: 0.9, opacity: 0, y: 20 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.9, opacity: 0, y: 20 }}
                transition={{ 
                  type: "spring", 
                  damping: 25, 
                  stiffness: 300 
                }}
                className="relative w-full max-w-sm"
              >
                {/* Effet de lumière */}
                <div className="absolute -inset-4 bg-gradient-to-r from-indigo-600/20 via-purple-600/10 
                              to-pink-600/20 blur-3xl" />
                
                {/* Carte du profil */}
                <div className="relative bg-gradient-to-br from-gray-800/90 to-gray-900/95 
                              backdrop-blur-2xl rounded-3xl border border-gray-700/50 
                              shadow-2xl overflow-hidden"
                     style={{
                       boxShadow: `
                         0 25px 50px -12px rgba(0, 0, 0, 0.5),
                         inset 0 1px 0 0 rgba(255, 255, 255, 0.1)
                       `
                     }}>
                  
                  {/* Barre de gradient */}
                  <div className={`h-1.5 bg-gradient-to-r ${roleColors[userData.role as keyof typeof roleColors] || roleColors.user}`} />
                  
                  {/* Header */}
                  <div className="p-8">
                    <div className="flex justify-between items-start mb-8">
                      <div className="flex items-center space-x-3">
                        <motion.div
                          initial={{ rotate: -180, scale: 0 }}
                          animate={{ rotate: 0, scale: 1 }}
                          transition={{ 
                            type: "spring", 
                            stiffness: 260, 
                            damping: 20 
                          }}
                          className="relative"
                        >
                          <div className={`absolute inset-0 bg-gradient-to-br ${roleColors[userData.role as keyof typeof roleColors] || roleColors.user} blur-lg opacity-50`} />
                          <div className={`relative p-3 bg-gradient-to-br ${roleColors[userData.role as keyof typeof roleColors] || roleColors.user} 
                                        rounded-2xl shadow-xl border border-gray-500/30`}>
                            <RoleIcon className="text-2xl text-white" />
                          </div>
                        </motion.div>
                        <div>
                          <h2 className="text-2xl font-bold bg-gradient-to-r from-gray-100 to-gray-300 
                                       bg-clip-text text-transparent">
                            {userData.firstName} {userData.lastName}
                          </h2>
                          <p className="text-gray-400 text-sm capitalize flex items-center space-x-1">
                            <RoleIcon className="text-xs" />
                            <span>{userData.role}</span>
                          </p>
                        </div>
                      </div>
                      <motion.button
                        whileHover={{ rotate: 90, scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={() => setIsOpen(false)}
                        className="p-2 hover:bg-gray-700/50 rounded-xl transition-all duration-200"
                      >
                        <FaTimes className="text-gray-400 hover:text-gray-200" />
                      </motion.button>
                    </div>

                    {/* Informations utilisateur */}
                    <div className="space-y-4 mb-8">
                      <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.1 }}
                        className="group"
                      >
                        <div className="flex items-center p-4 bg-gradient-to-r from-gray-700/30 to-gray-800/20 
                                      rounded-xl border border-gray-600/30 hover:border-indigo-500/30 
                                      transition-all duration-300 backdrop-blur-sm">
                          <div className="p-3 mr-4 rounded-xl bg-gradient-to-br from-indigo-900/50 to-indigo-800/30 
                                        border border-indigo-600/20 group-hover:from-indigo-800/50 
                                        group-hover:to-indigo-700/30 transition-all">
                            <FaEnvelope className="text-indigo-300" />
                          </div>
                          <div className="flex-1">
                            <p className="text-xs text-gray-400 mb-1">Email</p>
                            <p className="text-gray-200 truncate">{userData.email}</p>
                          </div>
                        </div>
                      </motion.div>

                      {userData.phone && (
                        <motion.div
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: 0.15 }}
                          className="group"
                        >
                          <div className="flex items-center p-4 bg-gradient-to-r from-gray-700/30 to-gray-800/20 
                                        rounded-xl border border-gray-600/30 hover:border-purple-500/30 
                                        transition-all duration-300 backdrop-blur-sm">
                            <div className="p-3 mr-4 rounded-xl bg-gradient-to-br from-purple-900/50 to-purple-800/30 
                                          border border-purple-600/20 group-hover:from-purple-800/50 
                                          group-hover:to-purple-700/30 transition-all">
                              <FaPhone className="text-purple-300" />
                            </div>
                            <div className="flex-1">
                              <p className="text-xs text-gray-400 mb-1">Phone</p>
                              <p className="text-gray-200">{userData.phone}</p>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </div>

                    {/* Bouton de déconnexion */}
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={handleLogout}
                      className="w-full bg-gradient-to-r from-red-600/90 to-orange-600/90 
                               text-white py-4 rounded-xl font-semibold shadow-xl 
                               hover:shadow-2xl transition-all duration-300
                               relative overflow-hidden group border border-red-500/30"
                    >
                      <div className="absolute inset-0 bg-gradient-to-r from-red-500 to-orange-600 
                                    opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                      <span className="relative z-10 flex items-center justify-center space-x-3">
                        <FaSignOutAlt className="text-lg" />
                        <span>Sign Out</span>
                      </span>
                    </motion.button>
                  </div>
                </div>
              </motion.div>
            </div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};

export default UserProfile;