import React from 'react'

export default function Ordermanagerdashboard() {
  return (
     <div style={{ minHeight: '100vh' }}>
      <AdminNavbar/>
      <div style={{ 
        display: 'flex',
        paddingTop: '64px' /* Add space for fixed navbar */
      }}>
        <AdminSidebar/>
        
        <div className="admin-dashboard-content" style={{ 
          padding: '20px', 
          flex: 1,
          minHeight: 'calc(100vh - 64px)' /* Account for navbar height */
        }}>
          
        </div>
      </div>
    </div>
  )
}
