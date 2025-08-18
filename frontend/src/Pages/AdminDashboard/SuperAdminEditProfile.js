import React from 'react';
import EditProfile from '../../Components/EditProfile';

export default function AdminEditProfile() {
  return (
    <EditProfile 
      userRole="super_admin"
    />
  );
}