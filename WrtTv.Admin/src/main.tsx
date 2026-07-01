import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ConfigProvider } from 'antd';
import trTR from 'antd/locale/tr_TR';
import AppLayout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Companies from './pages/Companies';
import ErpConnections from './pages/ErpConnections';
import Processes from './pages/Processes';
import Machines from './pages/Machines';
import Personnel from './pages/Personnel';
import './style.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ConfigProvider locale={trTR}>
      <BrowserRouter>
        <AppLayout>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/companies" element={<Companies />} />
            <Route path="/erp-connections" element={<ErpConnections />} />
            <Route path="/processes" element={<Processes />} />
            <Route path="/machines" element={<Machines />} />
            <Route path="/personnel" element={<Personnel />} />
          </Routes>
        </AppLayout>
      </BrowserRouter>
    </ConfigProvider>
  </React.StrictMode>
);
