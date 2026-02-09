// components/Account/SignUp.tsx
import { useState, FC } from 'react';
import { 
  FaTimes, FaUser, FaLock, FaEnvelope, 
  FaPhone, FaFacebook, FaGoogle, FaGem, FaEye, FaEyeSlash
} from 'react-icons/fa';
import { motion, AnimatePresence } from 'framer-motion';
import { useForm } from 'react-hook-form';

interface SignUpProps {
  onClose: () => void;
  onSwitchMode: () => void;
}

interface SignUpFormData {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  password: string;
}

const SignUp: FC<SignUpProps> = ({ onClose, onSwitchMode }) => {
  const [showModal, setShowModal] = useState(true);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm<SignUpFormData>();

  const handleClose = () => {
    setShowModal(false);
    setTimeout(onClose, 300);
  };

  const onSubmit = async (data: SignUpFormData) => {
    setIsLoading(true);
    setError('');
    
    try {
      const response = await fetch('/api/users/users', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      const result = await response.json();
      
      if (!response.ok) {
        throw new Error(result.error || 'Registration failed');
      }

      handleClose();
      alert('Registration successful!');
      
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('An unknown error occurred');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const fields = [
    { name: 'firstName', icon: FaUser, type: 'text', placeholder: 'First Name', required: true },
    { name: 'lastName', icon: FaUser, type: 'text', placeholder: 'Last Name', required: true },
    { name: 'email', icon: FaEnvelope, type: 'email', placeholder: 'Email', required: true },
    { name: 'phone', icon: FaPhone, type: 'tel', placeholder: 'Phone (Optional)', required: false },
    { name: 'password', icon: FaLock, type: 'password', placeholder: 'Password', required: true },
  ];

  return (
    <AnimatePresence>
      {showModal && (
        <>
          {/* Backdrop avec effet de verre */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            className="fixed inset-0 bg-gradient-to-br from-gray-900/90 via-indigo-900/70 to-purple-900/80 backdrop-blur-xl z-40"
          />
          
          {/* Modal Principal */}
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
              className="relative w-full max-w-md"
            >
              {/* Effet de lumière */}
              <div className="absolute -inset-4 bg-gradient-to-r from-indigo-600/20 via-purple-600/10 to-pink-600/20 blur-3xl" />
              
              {/* Carte du modal */}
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
                <div className="h-1.5 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500" />
                
                {/* Header */}
                <div className="p-8 pb-0">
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
                        <div className="absolute inset-0 bg-gradient-to-br from-indigo-500 to-purple-600 blur-lg opacity-50" />
                        <div className="relative p-3 bg-gradient-to-br from-indigo-600 to-purple-700 
                                      rounded-2xl shadow-xl border border-indigo-500/30">
                          <FaGem className="text-2xl text-white" />
                        </div>
                      </motion.div>
                      <div>
                        <h2 className="text-2xl font-bold bg-gradient-to-r from-gray-100 to-gray-300 
                                     bg-clip-text text-transparent">
                          Join Our Community
                        </h2>
                        <p className="text-gray-400 text-sm">Create your account in minutes</p>
                      </div>
                    </div>
                    <motion.button
                      whileHover={{ rotate: 90, scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={handleClose}
                      className="p-2 hover:bg-gray-700/50 rounded-xl transition-all duration-200"
                    >
                      <FaTimes className="text-gray-400 hover:text-gray-200" />
                    </motion.button>
                  </div>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit(onSubmit)} className="p-8 pt-6">
                  <div className="grid grid-cols-2 gap-4 mb-6">
                    {fields.slice(0, 2).map((field, index) => (
                      <motion.div
                        key={field.name}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 + index * 0.05 }}
                        className="space-y-2"
                      >
                        <div className="relative group">
                          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <field.icon className="h-4 w-4 text-gray-500 group-focus-within:text-indigo-400 
                                                 transition-all duration-300" />
                          </div>
                          <input
                            {...register(field.name as keyof SignUpFormData, { 
                              required: field.required && `${field.placeholder} is required`
                            })}
                            type={field.type}
                            placeholder={field.placeholder}
                            className="w-full pl-9 pr-3 py-3 bg-gray-700/50 border border-gray-600/50 
                                     rounded-xl text-gray-200 placeholder-gray-400 text-sm
                                     focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 
                                     focus:outline-none transition-all duration-300
                                     hover:border-gray-500/70 "
                          />
                          {errors[field.name as keyof SignUpFormData] && (
                            <p className="text-red-400 text-xs mt-1 ml-1">
                              {errors[field.name as keyof SignUpFormData]?.message}
                            </p>
                          )}
                        </div>
                      </motion.div>
                    ))}
                  </div>

                  <div className="space-y-4">
                    {fields.slice(2).map((field, index) => (
                      <motion.div
                        key={field.name}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.2 + index * 0.05 }}
                        className="space-y-2"
                      >
                        <div className="relative group">
                          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <field.icon className="h-5 w-5 text-gray-500 group-focus-within:text-indigo-400 
                                                 transition-all duration-300" />
                          </div>
                          <input
                            {...register(field.name as keyof SignUpFormData, { 
                              required: field.required && `${field.placeholder} is required`
                            })}
                            type={field.name === 'password' ? (showPassword ? "text" : "password") : field.type}
                            placeholder={field.placeholder}
                            className="w-full pl-10 pr-12 py-3.5 bg-gray-700/50 border border-gray-600/50 
                                     rounded-xl text-gray-200 placeholder-gray-400
                                     focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 
                                     focus:outline-none transition-all duration-300
                                     hover:border-gray-500/70 "
                          />
                          {field.name === 'password' && (
                            <motion.button
                              type="button"
                              onClick={() => setShowPassword(!showPassword)}
                              whileHover={{ scale: 1.1 }}
                              whileTap={{ scale: 0.9 }}
                              className="absolute inset-y-0 right-0 pr-3 flex items-center"
                            >
                              {showPassword ? (
                                <FaEyeSlash className="h-5 w-5 text-gray-400 hover:text-gray-300" />
                              ) : (
                                <FaEye className="h-5 w-5 text-gray-400 hover:text-gray-300" />
                              )}
                            </motion.button>
                          )}
                          {errors[field.name as keyof SignUpFormData] && (
                            <p className="text-red-400 text-xs mt-1 ml-1">
                              {errors[field.name as keyof SignUpFormData]?.message}
                            </p>
                          )}
                        </div>
                      </motion.div>
                    ))}
                  </div>

                  {error && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="p-4 bg-gradient-to-r from-red-900/30 to-red-800/20 
                               border border-red-700/30 rounded-xl backdrop-blur-sm mt-4"
                    >
                      <p className="text-red-300 text-sm text-center font-medium">
                        {error}
                      </p>
                    </motion.div>
                  )}

                  {/* Submit Button */}
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    type="submit"
                    disabled={isLoading}
                    className="w-full bg-gradient-to-r from-indigo-600/90 to-purple-600/90 
                             text-white py-4 rounded-xl font-semibold shadow-xl 
                             hover:shadow-2xl transition-all duration-300 mt-6
                             disabled:opacity-70 disabled:cursor-not-allowed
                             relative overflow-hidden group border border-indigo-500/30"
                  >
                    <div className="absolute inset-0 bg-gradient-to-r from-indigo-500 to-purple-600 
                                  opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                    <span className="relative z-10 flex items-center justify-center space-x-2">
                      {isLoading ? (
                        <>
                          <motion.div
                            animate={{ rotate: 360 }}
                            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                            className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full"
                          />
                          <span>Creating account...</span>
                        </>
                      ) : (
                        'Create Account'
                      )}
                    </span>
                  </motion.button>
                </form>

                {/* Divider */}
                <div className="px-8">
                  <div className="relative">
                    <div className="absolute inset-0 flex items-center">
                      <div className="w-full border-t border-gray-700/50"></div>
                    </div>
                    <div className="relative flex justify-center text-sm">
                      <span className="px-4 bg-gradient-to-b from-gray-800 to-gray-900 
                                     text-gray-500">Or sign up with</span>
                    </div>
                  </div>
                </div>

                {/* Social Login */}
                <div className="p-8 pt-6">
                  <div className="grid grid-cols-2 gap-4">
                    <motion.button
                      whileHover={{ y: -2 }}
                      whileTap={{ scale: 0.98 }}
                      className="flex items-center justify-center space-x-3 p-3.5 
                               bg-gray-700/50 border border-gray-600/50 rounded-xl 
                               hover:border-blue-500/50 hover:bg-gradient-to-r hover:from-blue-900/20 
                               hover:to-blue-800/10 transition-all duration-300
                               backdrop-blur-sm"
                    >
                      <FaFacebook className="h-5 w-5 text-blue-400" />
                      <span className="font-medium text-gray-300">Facebook</span>
                    </motion.button>
                    
                    <motion.button
                      whileHover={{ y: -2 }}
                      whileTap={{ scale: 0.98 }}
                      className="flex items-center justify-center space-x-3 p-3.5 
                               bg-gray-700/50 border border-gray-600/50 rounded-xl 
                               hover:border-red-500/50 hover:bg-gradient-to-r hover:from-red-900/20 
                               hover:to-red-800/10 transition-all duration-300
                               backdrop-blur-sm"
                    >
                      <FaGoogle className="h-5 w-5 text-red-400" />
                      <span className="font-medium text-gray-300">Google</span>
                    </motion.button>
                  </div>
                </div>

                {/* Login Link */}
                <div className="p-8 pt-0">
                  <div className="pt-6 border-t border-gray-700/50">
                    <p className="text-center text-gray-400">
                      Already have an account?{' '}
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={onSwitchMode}
                        className="font-semibold bg-gradient-to-r from-indigo-400 to-purple-400 
                                 bg-clip-text text-transparent hover:underline 
                                 underline-offset-2 transition-all"
                      >
                        Login
                      </motion.button>
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
};

export default SignUp;