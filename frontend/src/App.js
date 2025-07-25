import './App.css';

import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

import Home from './Pages/Home/Home';
import Aboutus from './Pages/About_us/Aboutus';
import Login from './Pages/Login/Login';
import Services from './Pages/Services/Services';
import Contact from './Pages/Contact/Contact';
import Productview from './Pages/Home/Productview';
import Signup from './Pages/Login/Signup';
import Resetpassword from './Pages/AdminDashboard/Resetpassword';
import AdminDashboard from './Pages/AdminDashboard/AdminDashboard'; // corrected import path

function App() {
  return (
    <Router>
      <div>
        <Routes>
          <Route path='/' element={<Home />} />
          <Route path='/Aboutus' element={<Aboutus />} />
          <Route path='/Services' element={<Services />} />
          <Route path='/Contact' element={<Contact />} />
          <Route path='/Login' element={<Login />} />
          <Route path='/productview' element={<Productview />} />
          <Route path='/signup' element={<Signup />} />
          <Route path='/forgot-password' element={<Resetpassword />} />
          {/* ADMIN DASHBOARD WITH NESTED ROUTES */}
          <Route path='/admin-dashboard/*' element={<AdminDashboard />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
