import React, { useEffect, useState } from 'react';
import { Table, Button, Space, Modal, Form, Input, Select, message, Popconfirm, Tag } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, ExperimentOutlined } from '@ant-design/icons';
import type { ErpConnection, CreateErpConnectionDto } from '../types';
import { erpConnectionsApi } from '../api';

const ErpConnections: React.FC = () => {
  const [connections, setConnections] = useState<ErpConnection[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingConnection, setEditingConnection] = useState<ErpConnection | null>(null);
  const [testing, setTesting] = useState<number | null>(null);
  const [form] = Form.useForm();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await erpConnectionsApi.getAll();
      setConnections(data);
    } catch (error) {
      message.error('Veriler yüklenirken hata oluştu');
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = () => {
    setEditingConnection(null);
    form.resetFields();
    setModalVisible(true);
  };

  const handleEdit = (record: ErpConnection) => {
    setEditingConnection(record);
    form.setFieldsValue({
      name: record.name,
      server: record.server,
      database: record.database,
      authType: record.authType,
      username: record.username,
      password: '',
    });
    setModalVisible(true);
  };

  const handleDelete = async (id: number) => {
    try {
      await erpConnectionsApi.delete(id);
      message.success('Bağlantı silindi');
      loadData();
    } catch (error: any) {
      message.error(error.response?.data || 'Silme işlemi başarısız');
    }
  };

  const handleTest = async (id: number) => {
    setTesting(id);
    try {
      const result = await erpConnectionsApi.test(id);
      if (result.success) {
        message.success(result.message);
      } else {
        message.error(result.message);
      }
      loadData();
    } catch (error) {
      message.error('Bağlantı testi başarısız');
    } finally {
      setTesting(null);
    }
  };

  const handleSubmit = async (values: CreateErpConnectionDto) => {
    try {
      if (editingConnection) {
        await erpConnectionsApi.update(editingConnection.id, values);
        message.success('Bağlantı güncellendi');
      } else {
        await erpConnectionsApi.create(values);
        message.success('Bağlantı eklendi');
      }
      setModalVisible(false);
      loadData();
    } catch (error: any) {
      message.error(error.response?.data || 'İşlem başarısız');
    }
  };

  const columns = [
    {
      title: 'Bağlantı Adı',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: 'Sunucu',
      dataIndex: 'server',
      key: 'server',
    },
    {
      title: 'Veritabanı',
      dataIndex: 'database',
      key: 'database',
    },
    {
      title: 'Kimlik Doğrulama',
      dataIndex: 'authType',
      key: 'authType',
      render: (type: string) => (
        <Tag color={type === 'Windows' ? 'blue' : 'green'}>
          {type === 'Windows' ? 'Windows Kimlik' : 'SQL Server'}
        </Tag>
      ),
    },
    {
      title: 'Son Test',
      dataIndex: 'lastTestSuccess',
      key: 'lastTestSuccess',
      render: (success: boolean | null, record: ErpConnection) => {
        if (success === null) return '-';
        return (
          <Tag color={success ? 'success' : 'error'}>
            {success ? 'Başarılı' : 'Başarısız'}
          </Tag>
        );
      },
    },
    {
      title: 'İşlemler',
      key: 'actions',
      render: (_: any, record: ErpConnection) => (
        <Space>
          <Button
            type="link"
            icon={<ExperimentOutlined />}
            loading={testing === record.id}
            onClick={() => handleTest(record.id)}
          >
            Test
          </Button>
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
        <h2 style={{ margin: 0 }}>ERP Bağlantıları</h2>
        <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
          Yeni Bağlantı Ekle
        </Button>
      </div>

      <Table
        columns={columns}
        dataSource={connections}
        rowKey="id"
        loading={loading}
      />

      <Modal
        title={editingConnection ? 'Bağlantı Düzenle' : 'Yeni Bağlantı Ekle'}
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        footer={null}
        width={500}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
        >
          <Form.Item
            name="name"
            label="Bağlantı Adı"
            rules={[{ required: true, message: 'Bağlantı adı gerekli' }]}
          >
            <Input placeholder="örn: Ana ERP Sunucusu" />
          </Form.Item>
          <Form.Item
            name="server"
            label="Sunucu"
            rules={[{ required: true, message: 'Sunucu adresi gerekli' }]}
          >
            <Input placeholder="örn: localhost veya 192.168.1.100" />
          </Form.Item>
          <Form.Item
            name="database"
            label="Veritabanı"
            rules={[{ required: true, message: 'Veritabanı adı gerekli' }]}
          >
            <Input placeholder="örn: ERP_DB" />
          </Form.Item>
          <Form.Item
            name="authType"
            label="Kimlik Doğrulama Türü"
            rules={[{ required: true }]}
          >
            <Select>
              <Select.Option value="Windows">Windows Kimlik Doğrulama</Select.Option>
              <Select.Option value="SqlServer">SQL Server Kimlik Doğrulama</Select.Option>
            </Select>
          </Form.Item>
          <Form.Item
            noStyle
            shouldUpdate={(prevValues, currentValues) => 
              prevValues.authType !== currentValues.authType
            }
          >
            {({ getFieldValue }) =>
              getFieldValue('authType') === 'SqlServer' ? (
                <>
                  <Form.Item
                    name="username"
                    label="Kullanıcı Adı"
                    rules={[{ required: true, message: 'Kullanıcı adı gerekli' }]}
                  >
                    <Input />
                  </Form.Item>
                  <Form.Item
                    name="password"
                    label="Şifre"
                    rules={[{ required: true, message: 'Şifre gerekli' }]}
                  >
                    <Input.Password />
                  </Form.Item>
                </>
              ) : null
            }
          </Form.Item>
          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit">
                {editingConnection ? 'Güncelle' : 'Ekle'}
              </Button>
              <Button onClick={() => setModalVisible(false)}>İptal</Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default ErpConnections;
