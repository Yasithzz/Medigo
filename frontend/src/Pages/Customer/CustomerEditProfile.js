
import React from 'react';
import EditProfile from '../../Components/EditProfile';
import CustomerNavbar from '../../Components/CustomerNavbar';

const CustomerEditProfile = () => {
  return (
    <>
      <CustomerNavbar />
      <EditProfile userRole="customer" />
    </>
  );
};

export default CustomerEditProfile;
