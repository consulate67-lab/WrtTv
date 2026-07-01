import React, { useEffect, useState } from 'react';
import { Table, Button, Space, Modal, Form, Input, InputNumber, Select, message, Popconfirm } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import type { Company, CreateCompanyDto, ErpConnection } from '../types';
import { companiesApi, erpConnectionsApi } from '../api';

const Companies: React.FC = () => {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [connections, setConnections] = useState<ErpConnection[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingCompany, setEditingCompany] = useState<Company | null>(null);
  const [form] = Form.useForm();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [companiesData, connectionsData] = await Promise.all([
        companiesApi.getAll(),
        erpConnectionsApi.getAll(),
      ]);
      setCompanies(companiesData);
      setConnections(connectionsData);
    } catch (error) {
      message.error('Veriler yüklenirken hata oluştu');
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = () => {
    setEditingCompany(null);
    form.resetFields();
    setModalVisible(true);
  };

  const handleEdit = (record: Company) => {
    setEditingCompany(record);
    form.setFieldsValue({
      name: record.name,
      address: record.address,
      phone: record.phone,
      email: record.email,
      rentalDurationMinutes: record.rentalDurationMinutes,
      defaultErpConnectionId: record.defaultErpConnectionId,
    });
    setModalVisible(true);
  };

  const handleDelete = async (id: number) => {
    try {
      await companiesApi.delete(id);
      message.success('Firma silindi');
      loadData();
    } catch (error) {
      message.error('Silme işlemi başarısız');
    }
  };

  const handleSubmit = async (values: CreateCompanyDto) => {
    try {
      if (editingCompany) {
        await companiesApi.update(editingCompany.id, values);
        message.success('Firma güncellendi');
      } else {
        await companiesApi.create(values);
        message.success('Firma eklendi');
      }
      setModalVisible(false);
      loadData();
    } catch (error: any) {
      message.error(error.response?.data || 'İşlem başarısız');
    }
  };

  const columns = [
    {
      title: 'Firma Adı',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: 'Adres',
      dataIndex: 'address',
      key: 'address',
    },
    {
      title: 'Telefon',
      dataIndex: 'phone',
      key: 'phone',
    },
    {
      title: 'E-posta',
      dataIndex: 'email',
      key: 'email',
    },
    {
      title: 'Kiralama Süresi (dk)',
      dataIndex: 'rentalDurationMinutes',
      key: 'rentalDurationMinutes',
    },
    {
      title: 'ERP Bağlantısı',
      dataIndex: 'defaultErpConnectionName',
      key: 'defaultErpConnectionName',
      render: (text: string) => text || '-',
    },
    {
      title: 'İşlemler',
      key: 'actions',
      render: (_: any, record: Company) => (
        <Space>
          <Button 
            type="link" 
            icon={<EditOutlined />} 
            onClick={() => handleEdit(record)}
          />
          <Popconfirm
            title="Silmek istediğinizden emin misiniz?"
            onConfirm={() => handleDelete(record.id)}
          >
            <Button type="link" danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
        <h2 style={{ margin: 0 }}>Firmalar</h2>
        <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
          Yeni Firma Ekle
        </Button>
      </div>

      <Table
        columns={columns}
        dataSource={companies}
        rowKey="id"
        loading={loading}
      />

      <Modal
        title={editingCompany ? 'Firma Düzenle' : 'Yeni Firma Ekle'}
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        footer={null}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
        >
          <Form.Item
            name="name"
            label="Firma Adı"
            rules={[{ required: true, message: 'Firma adı gerekli' }]}
          >
            <Input />
          </Form.Item>
          <Form.Item name="address" label="Adres">
            <Input.TextArea rows={2} />
          </Form.Item>
          <Form.Item name="phone" label="Telefon">
            <Input />
          </Form.Item>
          <Form.Item name="email" label="E-posta">
            <Input />
          </Form.Item>
          <Form.Item
            name="rentalDurationMinutes"
            label="Kiralama Süresi (dakika)"
            rules={[{ required: true, message: 'Kiralama süresi gerekli' }]}
          >
            <InputNumber min={1} max={1440} style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="defaultErpConnectionId" label="ERP Bağlantısı">
            <Select allowClear placeholder="Bağlantı seçin">
              {connections.map(conn => (
                <Select.Option key={conn.id} value={conn.id}>
                  {conn.name}
                </Select.Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit">
                {editingCompany ? 'Güncelle' : 'Ekle'}
              </Button>
              <Button onClick={() => setModalVisible(false)}>İptal</Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default Companies;
