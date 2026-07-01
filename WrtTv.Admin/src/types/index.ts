export interface Company {
  id: number;
  name: string;
  address: string;
  phone: string;
  email: string;
  rentalDurationMinutes: number;
  defaultErpConnectionId: number | null;
  defaultErpConnectionName: string | null;
  isActive: boolean;
  createdAt: string;
}

export interface CreateCompanyDto {
  name: string;
  address: string;
  phone: string;
  email: string;
  rentalDurationMinutes: number;
  defaultErpConnectionId: number | null;
}

export interface ErpConnection {
  id: number;
  name: string;
  server: string;
  database: string;
  authType: 'Windows' | 'SqlServer';
  lastTestedAt: string | null;
  lastTestSuccess: boolean | null;
  username?: string;
  password?: string;
}

export interface CreateErpConnectionDto {
  name: string;
  server: string;
  database: string;
  authType: 'Windows' | 'SqlServer';
  username: string;
  password: string;
}

export interface TestConnectionResult {
  success: boolean;
  message: string;
}

export interface ProcessDefinition {
  id: number;
  code: string;
  name: string;
  description: string;
  erpProcessCode: string;
  isActive: boolean;
  companyId: number;
  companyName: string;
  createdAt: string;
}

export interface CreateProcessDefinitionDto {
  code: string;
  name: string;
  description: string;
  erpProcessCode: string;
  companyId: number;
}

export interface MachineDefinition {
  id: number;
  code: string;
  name: string;
  description: string;
  erpMachineCode: string;
  isActive: boolean;
  companyId: number;
  companyName: string;
  createdAt: string;
}

export interface CreateMachineDefinitionDto {
  code: string;
  name: string;
  description: string;
  erpMachineCode: string;
  companyId: number;
}

export interface PersonnelDefinition {
  id: number;
  code: string;
  name: string;
  department: string;
  erpPersonnelCode: string;
  isActive: boolean;
  companyId: number;
  companyName: string;
  createdAt: string;
}

export interface CreatePersonnelDefinitionDto {
  code: string;
  name: string;
  department: string;
  erpPersonnelCode: string;
  companyId: number;
}
