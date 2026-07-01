import React, { useEffect, useState } from 'react';
import { Table, Button, Space, Modal, Form, Input, Select, message, Popconfirm } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import type { MachineDefinition, CreateMachineDefinitionDto, Company } from '../types';
import { machinesApi, companiesApi } from '../api';

const Machines: React.FC = () => {
  const [machines, setMachines] = useState<MachineDefinition[]>([]);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingMachine, setEditingMachine] = useState<MachineDefinition | null>(null);
  const [selectedCompanyId, setSelectedCompanyId] = useState<number | undefined>();
  const [form] = Form.useForm();

  useEffect(() => {
    loadData();
  }, [selectedCompanyId]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [machinesData, companiesData] = await Promise.all([
        machinesApi.getAll(selectedCompanyId),
        companiesApi.getAll(),
      ]);
      setMachines(machinesData);
      setCompanies(companiesData);
    } catch (error) {
      message.error('Veriler yüklenirken hata oluştu');
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = () => {
    setEditingMachine(null);
    form.resetFields();
    if (selectedCompanyId) {
      form.setFieldValue('companyId', selectedCompanyId);
    }
    setModalVisible(true);
  };

  const handleEdit = (record: MachineDefinition) => {
    setEditingMachine(record);
    form.setFieldsValue({
      code: record.code,
      name: record.name,
      description: record.description,
      erpMachineCode: record.erpMachineCode,
      companyId: record.companyId,
    });
    setModalVisible(true);
  };

  const handleDelete = async (id: number) => {
    try {
      await machinesApi.delete(id);
      message.success('Makine silindi');
      loadData();
    } catch (error) {
      message.error('Silme işlemi başarısız');
    }
  };

  const handleSubmit = async (values: CreateMachineDefinitionDto) => {
    try {
      if (editingMachine) {
        await machinesApi.update(editingMachine.id, values);
        message.success('Makine güncellendi');
      } else {
        await machinesApi.create(values);
        message.success('Makine eklendi');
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
      title: 'Makine Kodu',
      dataIndex: 'code',
      key: 'code',
    },
    {
      title: 'Makine Adı',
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
      dataIndex: 'erpMachineCode',
      key: 'erpMachineCode',
    },
    {
      title: 'İşlemler',
      key: 'actions',
      render: (_: any, record: MachineDefinition) => (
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
        <h2 style={{ margin: 0 }}>Makine Tanımları</h2>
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
            Yeni Makine Ekle
          </Button>
        </Space>
      </div>

      <Table
        columns={columns}
        dataSource={machines}
        rowKey="id"
        loading={loading}
      />

      <Modal
        title={editingMachine ? 'Makine Düzenle' : 'Yeni Makine Ekle'}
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
            label="Makine Kodu"
            rules={[{ required: true, message: 'Makine kodu gerekli' }]}
          >
            <Input />
          </Form.Item>
          <Form.Item
            name="name"
            label="Makine Adı"
            rules={[{ required: true, message: 'Makine adı gerekli' }]}
          >
            <Input />
          </Form.Item>
          <Form.Item name="description" label="Açıklama">
            <Input.TextArea rows={2} />
          </Form.Item>
          <Form.Item name="erpMachineCode" label="ERP Makine Kodu">
            <Input placeholder="ERP sistemindeki makine kodu" />
          </Form.Item>
          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit">
                {editingMachine ? 'Güncelle' : 'Ekle'}
              </Button>
              <Button onClick={() => setModalVisible(false)}>İptal</Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default Machines;
