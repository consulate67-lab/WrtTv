import axios from 'axios';
import type {
  Company,
  CreateCompanyDto,
  ErpConnection,
  CreateErpConnectionDto,
  TestConnectionResult,
  ProcessDefinition,
  CreateProcessDefinitionDto,
  MachineDefinition,
  CreateMachineDefinitionDto,
  PersonnelDefinition,
  CreatePersonnelDefinitionDto,
} from '../types';

const api = axios.create({
  baseURL: 'http://localhost:5240/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Companies API
export const companiesApi = {
  getAll: () => api.get<Company[]>('/companies').then(res => res.data),
  getById: (id: number) => api.get<Company>(`/companies/${id}`).then(res => res.data),
  create: (data: CreateCompanyDto) => api.post<Company>('/companies', data).then(res => res.data),
  update: (id: number, data: CreateCompanyDto) => api.put<Company>(`/companies/${id}`, data).then(res => res.data),
  delete: (id: number) => api.delete(`/companies/${id}`),
};

// ERP Connections API
export const erpConnectionsApi = {
  getAll: () => api.get<ErpConnection[]>('/erpconnections').then(res => res.data),
  getById: (id: number) => api.get<ErpConnection>(`/erpconnections/${id}`).then(res => res.data),
  create: (data: CreateErpConnectionDto) => api.post<ErpConnection>('/erpconnections', data).then(res => res.data),
  update: (id: number, data: CreateErpConnectionDto) => api.put<ErpConnection>(`/erpconnections/${id}`, data).then(res => res.data),
  delete: (id: number) => api.delete(`/erpconnections/${id}`),
  test: (id: number) => api.post<TestConnectionResult>(`/erpconnections/${id}/test`).then(res => res.data),
};

// Processes API
export const processesApi = {
  getAll: (companyId?: number) => {
    const params = companyId ? `?companyId=${companyId}` : '';
    return api.get<ProcessDefinition[]>(`/processes${params}`).then(res => res.data);
  },
  getById: (id: number) => api.get<ProcessDefinition>(`/processes/${id}`).then(res => res.data),
  create: (data: CreateProcessDefinitionDto) => api.post<ProcessDefinition>('/processes', data).then(res => res.data),
  update: (id: number, data: CreateProcessDefinitionDto) => api.put<ProcessDefinition>(`/processes/${id}`, data).then(res => res.data),
  delete: (id: number) => api.delete(`/processes/${id}`),
};

// Machines API
export const machinesApi = {
  getAll: (companyId?: number) => {
    const params = companyId ? `?companyId=${companyId}` : '';
    return api.get<MachineDefinition[]>(`/machines${params}`).then(res => res.data);
  },
  getById: (id: number) => api.get<MachineDefinition>(`/machines/${id}`).then(res => res.data),
  create: (data: CreateMachineDefinitionDto) => api.post<MachineDefinition>('/machines', data).then(res => res.data),
  update: (id: number, data: CreateMachineDefinitionDto) => api.put<MachineDefinition>(`/machines/${id}`, data).then(res => res.data),
  delete: (id: number) => api.delete(`/machines/${id}`),
};

// Personnel API
export const personnelApi = {
  getAll: (companyId?: number) => {
    const params = companyId ? `?companyId=${companyId}` : '';
    return api.get<PersonnelDefinition[]>(`/personnel${params}`).then(res => res.data);
  },
  getById: (id: number) => api.get<PersonnelDefinition>(`/personnel/${id}`).then(res => res.data),
  create: (data: CreatePersonnelDefinitionDto) => api.post<PersonnelDefinition>('/personnel', data).then(res => res.data),
  update: (id: number, data: CreatePersonnelDefinitionDto) => api.put<PersonnelDefinition>(`/personnel/${id}`, data).then(res => res.data),
  delete: (id: number) => api.delete(`/personnel/${id}`),
};
