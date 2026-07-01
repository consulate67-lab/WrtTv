import React, { useEffect, useState } from 'react';
import { Row, Col, Card, Statistic } from 'antd';
import { 
  BankOutlined, 
  DatabaseOutlined, 
  ThunderboltOutlined, 
  SettingOutlined,
  TeamOutlined,
} from '@ant-design/icons';
import { companiesApi, erpConnectionsApi, processesApi, machinesApi, personnelApi } from '../api';

const Dashboard: React.FC = () => {
  const [stats, setStats] = useState({
    companies: 0,
    connections: 0,
    processes: 0,
    machines: 0,
    personnel: 0,
  });

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const [companies, connections, processes, machines, personnel] = await Promise.all([
        companiesApi.getAll(),
        erpConnectionsApi.getAll(),
        processesApi.getAll(),
        machinesApi.getAll(),
        personnelApi.getAll(),
      ]);

      setStats({
        companies: companies.length,
        connections: connections.length,
        processes: processes.length,
        machines: machines.length,
        personnel: personnel.length,
      });
    } catch (error) {
      console.error('Error loading stats:', error);
    }
  };

  return (
    <div>
      <h2 style={{ marginBottom: 24 }}>Dashboard</h2>
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Toplam Firma"
              value={stats.companies}
              prefix={<BankOutlined />}
              valueStyle={{ color: '#3f8600' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="ERP Bağlantısı"
              value={stats.connections}
              prefix={<DatabaseOutlined />}
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Proses Sayısı"
              value={stats.processes}
              prefix={<ThunderboltOutlined />}
              valueStyle={{ color: '#722ed1' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Makine Sayısı"
              value={stats.machines}
              prefix={<SettingOutlined />}
              valueStyle={{ color: '#cf1322' }}
            />
          </Card>
        </Col>
      </Row>
      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Personel Sayısı"
              value={stats.personnel}
              prefix={<TeamOutlined />}
              valueStyle={{ color: '#faad14' }}
            />
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default Dashboard;
