import React, { useEffect, useState } from 'react';
import { Table, Button, Space, Modal, Form, Input, Select, message, Popconfirm } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import type { PersonnelDefinition, CreatePersonnelDefinitionDto, Company } from '../types';
import { personnelApi, companiesApi } from '../api';

const Personnel: React.FC = () => {
  const [personnel, setPersonnel] = useState<PersonnelDefinition[]>([]);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingPerson, setEditingPerson] = useState<PersonnelDefinition | null>(null);
  const [selectedCompanyId, setSelectedCompanyId] = useState<number | undefined>();
  const [form] = Form.useForm();

  useEffect(() => {
    loadData();
  }, [selectedCompanyId]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [personnelData, companiesData] = await Promise.all([
        personnelApi.getAll(selectedCompanyId),
        companiesApi.getAll(),
      ]);
      setPersonnel(personnelData);
      setCompanies(companiesData);
    } catch (error) {
      message.error('Veriler yüklenirken hata oluştu');
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = () => {
    setEditingPerson(null);
    form.resetFields();
    if (selectedCompanyId) {
      form.setFieldValue('companyId', selectedCompanyId);
    }
    setModalVisible(true);
  };

  const handleEdit = (record: PersonnelDefinition) => {
    setEditingPerson(record);
    form.setFieldsValue({
      code: record.code,
      name: record.name,
      department: record.department,
      erpPersonnelCode: record.erpPersonnelCode,
      companyId: record.companyId,
    });
    setModalVisible(true);
  };

  const handleDelete = async (id: number) => {
    try {
      await personnelApi.delete(id);
      message.success('Personel silindi');
      loadData();
    } catch (error) {
      message.error('Silme işlemi başarısız');
    }
  };

  const handleSubmit = async (values: CreatePersonnelDefinitionDto) => {
    try {
      if (editingPerson) {
        await personnelApi.update(editingPerson.id, values);
        message.success('Personel güncellendi');
      } else {
        await personnelApi.create(values);
        message.success('Personel eklendi');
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
      title: 'Personel Kodu',
      dataIndex: 'code',
      key: 'code',
    },
    {
      title: 'Personel Adı',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: 'Departman',
      dataIndex: 'department',
      key: 'department',
    },
    {
      title: 'ERP Kodu',
      dataIndex: 'erpPersonnelCode',
      key: 'erpPersonnelCode',
    },
    {
      title: 'İşlemler',
      key: 'actions',
      render: (_: any, record: PersonnelDefinition) => (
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
        <h2 style={{ margin: 0 }}>Personel Tanımları</h2>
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
            Yeni Personel Ekle
          </Button>
        </Space>
      </div>

      <Table
        columns={columns}
        dataSource={personnel}
        rowKey="id"
        loading={loading}
      />

      <Modal
        title={editingPerson ? 'Personel Düzenle' : 'Yeni Personel Ekle'}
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
            label="Personel Kodu"
            rules={[{ required: true, message: 'Personel kodu gerekli' }]}
          >
            <Input />
          </Form.Item>
          <Form.Item
            name="name"
            label="Personel Adı"
            rules={[{ required: true, message: 'Personel adı gerekli' }]}
          >
            <Input />
          </Form.Item>
          <Form.Item name="department" label="Departman">
            <Input />
          </Form.Item>
          <Form.Item name="erpPersonnelCode" label="ERP Personel Kodu">
            <Input placeholder="ERP sistemindeki personel kodu" />
          </Form.Item>
          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit">
                {editingPerson ? 'Güncelle' : 'Ekle'}
              </Button>
              <Button onClick={() => setModalVisible(false)}>İptal</Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default Personnel;
