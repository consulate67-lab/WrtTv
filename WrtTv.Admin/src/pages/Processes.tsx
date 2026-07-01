import React, { useEffect, useState } from 'react';
import { Table, Button, Space, Modal, Form, Input, Select, message, Popconfirm } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import type { ProcessDefinition, CreateProcessDefinitionDto, Company } from '../types';
import { processesApi, companiesApi } from '../api';

const Processes: React.FC = () => {
  const [processes, setProcesses] = useState<ProcessDefinition[]>([]);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingProcess, setEditingProcess] = useState<ProcessDefinition | null>(null);
  const [selectedCompanyId, setSelectedCompanyId] = useState<number | undefined>();
  const [form] = Form.useForm();

  useEffect(() => {
    loadData();
  }, [selectedCompanyId]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [processesData, companiesData] = await Promise.all([
        processesApi.getAll(selectedCompanyId),
        companiesApi.getAll(),
      ]);
      setProcesses(processesData);
      setCompanies(companiesData);
    } catch (error) {
      message.error('Veriler yüklenirken hata oluştu');
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = () => {
    setEditingProcess(null);
    form.resetFields();
    if (selectedCompanyId) {
      form.setFieldValue('companyId', selectedCompanyId);
    }
    setModalVisible(true);
  };

  const handleEdit = (record: ProcessDefinition) => {
    setEditingProcess(record);
    form.setFieldsValue({
      code: record.code,
      name: record.name,
      description: record.description,
      erpProcessCode: record.erpProcessCode,
      companyId: record.companyId,
    });
    setModalVisible(true);
  };

  const handleDelete = async (id: number) => {
    try {
      await processesApi.delete(id);
      message.success('Proses silindi');
      loadData();
    } catch (error) {
      message.error('Silme işlemi başarısız');
    }
  };

  const handleSubmit = async (values: CreateProcessDefinitionDto) => {
    try {
      if (editingProcess) {
        await processesApi.update(editingProcess.id, values);
        message.success('Proses güncellendi');
      } else {
        await processesApi.create(values);
        message.success('Proses eklendi');
      }
      setModalVisible(false);
      loadData();
    } catch (error: any) {
      message.error(error.response?.data || 'İşlem başarısız');
    }
  };

  const columns = [
    {
      title: 'Firma',
      dataIndex: 'companyName',
      key: 'companyName',
    },
    {
      title: 'Proses Kodu',
      dataIndex: 'code',
      key: 'code',
    },
    {
      title: 'Proses Adı',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: 'Açıklama',
      dataIndex: 'description',
      key: 'description',
    },
    {
      title: 'ERP Kodu',
      dataIndex: 'erpProcessCode',
      key: 'erpProcessCode',
    },
    {
      title: 'İşlemler',
      key: 'actions',
      render: (_: any, record: ProcessDefinition) => (
        <Space>
          <Button type="link" icon={<EditOutlined />} onClick={() => handleEdit(record)} />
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
        <h2 style={{ margin: 0 }}>Proses Tanımları</h2>
        <Space>
          <Select
            placeholder="Firma Filtrele"
            allowClear
            style={{ width: 200 }}
            value={selectedCompanyId}
            onChange={(value) => setSelectedCompanyId(value)}
          >
            {companies.map(company => (
              <Select.Option key={company.id} value={company.id}>
                {company.name}
              </Select.Option>
            ))}
          </Select>
          <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
            Yeni Proses Ekle
          </Button>
        </Space>
      </div>

      <Table
        columns={columns}
        dataSource={processes}
        rowKey="id"
        loading={loading}
      />

      <Modal
        title={editingProcess ? 'Proses Düzenle' : 'Yeni Proses Ekle'}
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
            name="companyId"
            label="Firma"
            rules={[{ required: true, message: 'Firma seçimi gerekli' }]}
          >
            <Select placeholder="Firma seçin">
              {companies.map(company => (
                <Select.Option key={company.id} value={company.id}>
                  {company.name}
                </Select.Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item
            name="code"
            label="Proses Kodu"
            rules={[{ required: true, message: 'Proses kodu gerekli' }]}
          >
            <Input />
          </Form.Item>
          <Form.Item
            name="name"
            label="Proses Adı"
            rules={[{ required: true, message: 'Proses adı gerekli' }]}
          >
            <Input />
          </Form.Item>
          <Form.Item name="description" label="Açıklama">
            <Input.TextArea rows={2} />
          </Form.Item>
          <Form.Item name="erpProcessCode" label="ERP Proses Kodu">
            <Input placeholder="ERP sistemindeki proses kodu" />
          </Form.Item>
          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit">
                {editingProcess ? 'Güncelle' : 'Ekle'}
              </Button>
              <Button onClick={() => setModalVisible(false)}>İptal</Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default Processes;
