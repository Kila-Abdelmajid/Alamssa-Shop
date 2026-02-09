import React from 'react';
import Dashboard from '@/components/Admin/users/usersListe/UserList'; // Assurez-vous que le chemin est correct
// import './AdminPage.css'; // Fichier CSS pour styliser la page

const AdminPage: React.FC = () => {
  return (
    <div className="admin-page">
      <Dashboard />
      <div className="admin-content">
       
      </div>
    </div>
  );
};

export default AdminPage;
