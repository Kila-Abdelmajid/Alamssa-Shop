'use client'
import React, { useState } from 'react'
import { motion } from 'framer-motion'
import {
  FaMapMarkerAlt,
  FaPhone,
  FaEnvelope,
  FaLinkedin,
  FaFacebook,
  FaInstagram,
  FaWhatsapp,
  FaPaperPlane
} from 'react-icons/fa'
import { FiCheckCircle } from 'react-icons/fi'

interface FormData {
  name: string
  Email: string
  Sujet: string
  Message: string
}

const Contact: React.FC = () => {
  const [formData, setFormData] = useState<FormData>({
    name: '',
    Email: '',
    Sujet: '',
    Message: '',
  })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitSuccess, setSubmitSuccess] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    
    try {
      const messageResponse = await fetch('/api/messages/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })
      
      if (!messageResponse.ok) {
        throw new Error('Échec de l\'envoi du message')
      }
      
      
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      setSubmitSuccess(true)
      setFormData({ name: '', Email: '', Sujet: '', Message: '' })

      setTimeout(() => setSubmitSuccess(false), 5000)
    } catch (error) {
      console.error(error)
      alert('Échec de l\'envoi du message')
    } finally {
      setIsSubmitting(false)
    }
  }

   return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-indigo-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-16">
          <motion.h1
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="text-4xl md:text-5xl font-bold text-gray-800 mb-6"
          >
            Contactez-Nous
          </motion.h1>
          
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: 120 }}
            transition={{ delay: 0.3, duration: 0.8 }}
            className="h-1 bg-gradient-to-r from-indigo-500 to-purple-500 mx-auto rounded-full"
          />
          
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="text-xl text-gray-600 mt-8 max-w-2xl mx-auto"
          >
            Notre équipe est prête à répondre à toutes vos questions et à vous accompagner dans votre projet
          </motion.p>
        </div>

        <div className="grid lg:grid-cols-2 gap-12">
          {/* Section Informations */}
          <motion.div
            initial={{ x: -30, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ duration: 0.6 }}
            className="space-y-8"
          >
            <div className="bg-white rounded-2xl shadow-lg p-8 border border-gray-100">
              <h2 className="text-2xl font-bold text-gray-800 mb-6">Nos informations</h2>
              
              <div className="space-y-6">
                <div className="flex items-start space-x-4">
                  <div className="bg-indigo-100 p-3 rounded-full flex-shrink-0 mt-1">
                    <FaMapMarkerAlt className="text-xl text-indigo-600" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-800 mb-1">Notre Adresse</h3>
                    <p className="text-gray-600">
                      rue azelf essaouira <br />
                      Essaouira, Maroc<br />
                      <span className="text-indigo-500 text-sm mt-1 block">
                        Ouvert du Lundi au Vendredi: 8h00 - 18h00
                      </span>
                    </p>
                  </div>
                </div>

                <div className="flex items-start space-x-4">
                  <div className="bg-indigo-100 p-3 rounded-full flex-shrink-0 mt-1">
                    <FaPhone className="text-xl text-indigo-600" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-800 mb-1">Téléphone</h3>
                    <p className="text-gray-600">
                      +212 657972560<br />
                      +212 657972560
                    </p>
                    <div className="mt-3">
                      <a 
                        href="https://wa.me/212657972560" 
                        target="_blank" 
                        rel="noopener noreferrer" 
                        className="inline-flex items-center text-green-600 hover:text-green-500 transition-colors"
                      >
                        <FaWhatsapp className="mr-2" />
                        WhatsApp: +212 657 972 560
                      </a>
                    </div>
                  </div>
                </div>

                <div className="flex items-start space-x-4">
                  <div className="bg-indigo-100 p-3 rounded-full flex-shrink-0 mt-1">
                    <FaEnvelope className="text-xl text-indigo-600" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-800 mb-1">Email</h3>
                    <p className="text-gray-600">
                      <a href="mailto:AlamsaaContact@gmail.com" className="hover:text-indigo-600 transition-colors">
                        AlamsaaContact@gmail.com
                      </a><br />
                      <a href="mailto:AlamssaSupport@gmail.com" className="hover:text-indigo-600 transition-colors">
                        AlamssaSupport@gmail.com
                      </a>
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl shadow-lg p-8 border border-gray-100">
              <h2 className="text-2xl font-bold text-gray-800 mb-6">Suivez-nous</h2>
              
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {[
                  { 
                    icon: <FaLinkedin className="text-xl text-white" />, 
                    url: 'https://www.linkedin.com/in/abdelmajid-kila-030b72267?utm_source=share&utm_campaign=share_via&utm_content=profile&utm_medium=android_app', 
                    bg: 'bg-[#0A66C2] hover:bg-[#0A66C2]/90',
                    name: 'LinkedIn' 
                  },
                  { 
                    icon: <FaFacebook className="text-xl text-white" />, 
                    url: 'https://www.facebook.com/share/14UUyv2HXGQ/', 
                    bg: 'bg-[#1877F2] hover:bg-[#1877F2]/90',
                    name: 'Facebook' 
                  },
                  
                  { 
                    icon: <FaInstagram className="text-xl text-white" />, 
                    url: 'https://www.instagram.com/kila_abdelmajid?igsh=bnFoeGF5MzBzZ3ls', 
                    bg: 'bg-gradient-to-r from-[#833AB4] via-[#FD1D1D] to-[#FCB045] hover:opacity-90',
                    name: 'Instagram' 
                  },
                  { 
                    icon: <FaWhatsapp className="text-xl text-white" />, 
                    url: 'https://wa.me/212657972560', 
                    bg: 'bg-[#25D366] hover:bg-[#25D366]/90',
                    name: 'WhatsApp' 
                  }
                ].map((social, index) => (
                  <motion.a
                    key={index}
                    whileHover={{ y: -5 }}
                    whileTap={{ scale: 0.95 }}
                    href={social.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`${social.bg} rounded-xl p-4 text-center transition-all flex flex-col items-center justify-center h-full shadow-md`}
                  >
                    <div className="mb-2">{social.icon}</div>
                    <span className="text-sm text-white font-medium">{social.name}</span>
                  </motion.a>
                ))}
              </div>
            </div>
          </motion.div>

          {/* Formulaire de contact */}
          <motion.div
            initial={{ x: 30, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ duration: 0.6 }}
            className="bg-white rounded-2xl shadow-lg p-8 border border-gray-100"
          >
            <div className="mb-8">
              <h2 className="text-2xl font-bold text-gray-800 mb-2">Envoyez-nous un message</h2>
              <p className="text-gray-600">Nous vous répondrons dans les plus brefs délais</p>
            </div>
            
            {submitSuccess && (
              <motion.div 
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="bg-green-100 border border-green-300 rounded-xl p-4 mb-6 text-green-700 flex items-center"
              >
                <FiCheckCircle className="text-xl mr-3 flex-shrink-0" />
                <span>Votre message a été envoyé avec succès !</span>
              </motion.div>
            )}
            
            <form className="space-y-6" onSubmit={handleSubmit}>
              <div>
                <label className="block text-gray-700 font-medium mb-2">
                  Nom Complet
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg text-gray-700 placeholder-gray-400 focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                  placeholder="Votre nom complet"
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-gray-700 font-medium mb-2">
                  Adresse Email
                </label>
                <input
                  type="email"
                  required
                  value={formData.Email}
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg text-gray-700 placeholder-gray-400 focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                  placeholder="exemple@alamssa.ma"
                  onChange={(e) => setFormData({ ...formData, Email: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-gray-700 font-medium mb-2">
                  Sujet
                </label>
                <input
                  type="text"
                  required
                  value={formData.Sujet}
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg text-gray-700 placeholder-gray-400 focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                  placeholder="Sujet de votre message"
                  onChange={(e) => setFormData({ ...formData, Sujet: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-gray-700 font-medium mb-2">
                  Message
                </label>
                <textarea
                  required
                  rows={5}
                  value={formData.Message}
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg text-gray-700 placeholder-gray-400 focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                  placeholder="Décrivez votre demande..."
                  onChange={(e) => setFormData({ ...formData, Message: e.target.value })}
                />
              </div>
              
              <div>
                <motion.button 
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white py-4 px-6 rounded-xl font-semibold shadow-md hover:shadow-lg transition-all flex items-center justify-center"
                >
                  {isSubmitting ? (
                    <span className="flex items-center">
                      <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Envoi en cours...
                    </span>
                  ) : (
                    <span className="flex items-center">
                      <FaPaperPlane className="mr-3" />
                      Envoyer le Message
                    </span>
                  )}
                </motion.button>
              </div>
            </form>
          </motion.div>
        </div>
      </div>
    </div>
  )
}

export default Contact